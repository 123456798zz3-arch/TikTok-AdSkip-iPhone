package app.adskip;

import java.io.BufferedOutputStream;
import java.io.DataOutputStream;
import java.io.FileOutputStream;
import java.lang.reflect.Method;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.file.Files;
import java.nio.file.Paths;

/**
 * Прогоняет настоящие Tiny.make и Frames.paint по плоскостям из файла: с их ответами сверяются JavaScript и расчёт на Python.
 * Третье слово командной строки paint: ещё и цветной кадр, если плоскости лежат подряд.
 */
final class TinyRun {
    public static void main(String[] args) throws Exception {
        ByteBuffer in = ByteBuffer.wrap(Files.readAllBytes(Paths.get(args[0]))).order(ByteOrder.LITTLE_ENDIAN);
        Method paint = null;
        if (args.length > 2) {
            paint = Frames.class.getDeclaredMethod("paint", byte[].class, int.class, int.class, byte[].class, byte[].class, byte[].class);
            paint.setAccessible(true);
        }
        try (DataOutputStream out = new DataOutputStream(new BufferedOutputStream(new FileOutputStream(args[1]), 1 << 20))) {
            Tiny tiny = new Tiny();
            while (in.remaining() > 0) {
                int[] a = new int[12];
                for (int i = 0; i < a.length; i++) a[i] = in.getInt();
                byte[] data = new byte[a[11]];
                in.get(data);
                int[] made = tiny.make(part(data, a[8]), a[4], a[5], part(data, a[9]), part(data, a[10]), a[6], a[7], a[2], a[3], a[0], a[1]);
                out.writeInt(made.length);
                for (int v : made) out.writeInt(v);
                if (paint == null) continue;
                int n = a[0] * a[1], c = (a[0] + 1) / 2 * ((a[1] + 1) / 2);
                byte[] y = new byte[n], u = new byte[c], v = new byte[c];
                System.arraycopy(data, 0, y, 0, n);
                System.arraycopy(data, n, u, 0, c);
                System.arraycopy(data, n + c, v, 0, c);
                out.write((byte[]) paint.invoke(null, null, a[0], a[1], y, u, v));
            }
        }
    }

    /** Плоскости в Image.Plane это отдельные буферы, каждый со своим началом. */
    private static ByteBuffer part(byte[] data, int from) {
        return ByteBuffer.wrap(data, from, data.length - from).slice();
    }
}
