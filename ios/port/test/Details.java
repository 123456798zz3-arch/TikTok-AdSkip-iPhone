package app.adskip;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;

/** Текст отчёта по каждой записи: Details ПАПКА записи.case… Рядом details.mjs делает то же переведённым кодом, тексты сверяет details.sh. */
public class Details {
    public static void main(String[] a) throws Exception {
        Verdict verdict = Verdict.ready();
        for (String f : Arrays.asList(a).subList(1, a.length)) try (DataInputStream in = Off.open(Paths.get(f))) {
            Off.Case c = new Off.Case(in);
            c.load();
            Path told = Paths.get(c.base + ".vtt");
            Speech speech = Files.exists(told) ? new Speech(Speech.parse(Run.read(told.toString())), verdict.voice) : Speech.NONE;
            Run.Tape tape = new Run.Tape(c, 1);
            Scan scan = new Scan(new Words(), verdict, tape, () -> speech, false);
            while (scan.step(0)) { }
            Clip clip = new Clip("7000000000000000001", 3, c.d, new ArrayList<>(), c.key.length() % 2 == 0, new ArrayList<>(Arrays.asList("x")));
            clip.link = "https://www.tiktok.com/@avtor/video/7000000000000000001";
            clip.scan = scan;
            clip.speech = speech;
            clip.over = true;
            clip.took = 12345;
            clip.report = Report.details(scan);
            // Пропуск, тот же ещё раз внахлёст, второй в стороне, и второй человек вернул.
            clip.skip(1000, 4500);
            clip.skip(2000, 6120);
            clip.skip(20_000, 25_400);
            clip.restore(20_000, 25_000);
            String text = Report.text(clip, Report.PART, 61.237, "телефон", "в отчёте", Arrays.asList("строка раз", "строка два")) + Report.caption(clip, Report.EXTRA, 7.5);
            Files.write(Paths.get(a[0], c.key + ".txt"), text.getBytes(StandardCharsets.UTF_8));
        }
    }
}
