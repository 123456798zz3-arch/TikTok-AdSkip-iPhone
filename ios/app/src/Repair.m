#import "Repair.h"
#import "Log.h"
#import "Reach.h"
#import <Security/Security.h>
#import <dlfcn.h>
#import <mach-o/dyld.h>
#import <mach-o/ldsyms.h>
#import <mach-o/loader.h>
#import <mach-o/nlist.h>
#import <mach/mach.h>
#import <stdatomic.h>

/** Сколько вызовов связки ключей идёт через нас, сколько из них повторено без чужой группы и сколько папок создано взамен общих. */
static atomic_int places, saved, folders;

// --- Связка ключей ------------------------------------------------------

/** Та же просьба без группы: запись ляжет в группу, которая у приложения есть. У новых ключей группа бывает и во вложенных настройках. */
static NSDictionary *own(CFDictionaryRef query) {
    NSMutableDictionary *out = [(__bridge NSDictionary *)query mutableCopy];
    [out removeObjectForKey:(__bridge id)kSecAttrAccessGroup];
    for (id part in @[(__bridge id)kSecPrivateKeyAttrs, (__bridge id)kSecPublicKeyAttrs]) {
        if ([out[part] isKindOfClass:NSDictionary.class]) out[part] = own((__bridge CFDictionaryRef)out[part]);
    }
    return out;
}

/** Просили чужую группу, и iOS отказала. */
static BOOL denied(OSStatus s, CFDictionaryRef query) {
    if (s != errSecMissingEntitlement || !query || [own(query) isEqual:(__bridge NSDictionary *)query]) return NO;
    atomic_fetch_add(&saved, 1);
    return YES;
}

static OSStatus find(CFDictionaryRef query, CFTypeRef *out) {
    OSStatus s = SecItemCopyMatching(query, out);
    return denied(s, query) ? SecItemCopyMatching((__bridge CFDictionaryRef)own(query), out) : s;
}

static OSStatus add(CFDictionaryRef item, CFTypeRef *out) {
    OSStatus s = SecItemAdd(item, out);
    return denied(s, item) ? SecItemAdd((__bridge CFDictionaryRef)own(item), out) : s;
}

static OSStatus update(CFDictionaryRef query, CFDictionaryRef more) {
    OSStatus s = SecItemUpdate(query, more);
    return denied(s, query) || denied(s, more) ? SecItemUpdate((__bridge CFDictionaryRef)own(query), (__bridge CFDictionaryRef)own(more)) : s;
}

static OSStatus drop(CFDictionaryRef query) {
    OSStatus s = SecItemDelete(query);
    return denied(s, query) ? SecItemDelete((__bridge CFDictionaryRef)own(query)) : s;
}

static SecKeyRef create(CFDictionaryRef wish, CFErrorRef *error) {
    CFErrorRef why = NULL;
    SecKeyRef key = SecKeyCreateRandomKey(wish, &why);
    if (!key && why && denied((OSStatus)CFErrorGetCode(why), wish)) {
        CFRelease(why);
        why = NULL;
        key = SecKeyCreateRandomKey((__bridge CFDictionaryRef)own(wish), &why);
    }
    if (error) *error = why;
    else if (why) CFRelease(why);
    return key;
}

static OSStatus generate(CFDictionaryRef wish, SecKeyRef *open, SecKeyRef *closed) {
    OSStatus s = SecKeyGeneratePair(wish, open, closed);
    return denied(s, wish) ? SecKeyGeneratePair((__bridge CFDictionaryRef)own(wish), open, closed) : s;
}

static struct {
    const char *name;
    void *real, *fresh;
} const SWAPS[] = {
    {"_SecItemCopyMatching", (void *)SecItemCopyMatching, (void *)find},
    {"_SecItemAdd", (void *)SecItemAdd, (void *)add},
    {"_SecItemUpdate", (void *)SecItemUpdate, (void *)update},
    {"_SecItemDelete", (void *)SecItemDelete, (void *)drop},
    {"_SecKeyCreateRandomKey", (void *)SecKeyCreateRandomKey, (void *)create},
    {"_SecKeyGeneratePair", (void *)SecKeyGeneratePair, (void *)generate},
};

/** Папка приложения в пути файла. Чужие файлы не трогаем. */
static char folder[256];

/** Каждый файл программы держит таблицу адресов чужих функций. Меняем в ней адреса тех, что в SWAPS. */
static void visit(const struct mach_header *head, intptr_t slide) {
    const struct mach_header_64 *h = (const struct mach_header_64 *)head;
    Dl_info file;
    if (h == &_mh_dylib_header || h->magic != MH_MAGIC_64 || !dladdr(head, &file) || !file.dli_fname || !strstr(file.dli_fname, folder)) return;
    const struct segment_command_64 *link = NULL;
    const struct symtab_command *table = NULL;
    const struct dysymtab_command *dynamic = NULL;
    const char *first = (const char *)(h + 1), *at = first;
    for (uint32_t i = 0; i < h->ncmds; i++, at += ((const struct load_command *)at)->cmdsize) {
        uint32_t kind = ((const struct load_command *)at)->cmd;
        if (kind == LC_SEGMENT_64 && !strncmp(((const struct segment_command_64 *)at)->segname, SEG_LINKEDIT, 16)) link = (const struct segment_command_64 *)at;
        else if (kind == LC_SYMTAB) table = (const struct symtab_command *)at;
        else if (kind == LC_DYSYMTAB) dynamic = (const struct dysymtab_command *)at;
    }
    if (!link || !table || !dynamic || !dynamic->nindirectsyms) return;
    uintptr_t base = (uintptr_t)slide + link->vmaddr - link->fileoff;
    const struct nlist_64 *symbols = (const struct nlist_64 *)(base + table->symoff);
    const char *names = (const char *)(base + table->stroff);
    const uint32_t *order = (const uint32_t *)(base + dynamic->indirectsymoff);
    at = first;
    for (uint32_t i = 0; i < h->ncmds; i++, at += ((const struct load_command *)at)->cmdsize) {
        const struct segment_command_64 *part = (const struct segment_command_64 *)at;
        if (part->cmd != LC_SEGMENT_64 || strncmp(part->segname, "__DATA", 6)) continue;
        const struct section_64 *s = (const struct section_64 *)(part + 1);
        for (uint32_t j = 0; j < part->nsects; j++, s++) {
            uint32_t type = s->flags & SECTION_TYPE;
            if (type != S_LAZY_SYMBOL_POINTERS && type != S_NON_LAZY_SYMBOL_POINTERS) continue;
            void **slots = (void **)((uintptr_t)slide + s->addr);
            for (uint32_t k = 0, n = (uint32_t)(s->size / sizeof(void *)); k < n && s->reserved1 + k < dynamic->nindirectsyms; k++) {
                uint32_t symbol = order[s->reserved1 + k];
                if (symbol & (INDIRECT_SYMBOL_LOCAL | INDIRECT_SYMBOL_ABS) || symbol >= table->nsyms) continue;
                const char *name = names + symbols[symbol].n_un.n_strx;
                if (strncmp(name, "_Sec", 4)) continue;
                for (size_t w = 0; w < sizeof SWAPS / sizeof *SWAPS; w++) {
                    // Другой адрес значит, что связку ключей уже чинит кто-то ещё, например LiveContainer. Двоим там делать нечего.
                    if (strcmp(name, SWAPS[w].name) || slots[k] != SWAPS[w].real) continue;
                    // Таблица закрыта от записи сразу после запуска.
                    vm_address_t slot = (vm_address_t)&slots[k];
                    if (vm_protect(mach_task_self(), slot, sizeof(void *), false, VM_PROT_READ | VM_PROT_WRITE | VM_PROT_COPY) != KERN_SUCCESS) continue;
                    slots[k] = SWAPS[w].fresh;
                    atomic_fetch_add(&places, 1);
                }
            }
        }
    }
}

// --- Общая папка --------------------------------------------------------

static NSURL *home(NSString *group) {
    NSFileManager *files = NSFileManager.defaultManager;
    NSURL *library = [files URLsForDirectory:NSLibraryDirectory inDomains:NSUserDomainMask].firstObject;
    NSURL *own = [library URLByAppendingPathComponent:[@"AdSkip/Groups/" stringByAppendingString:group.lastPathComponent] isDirectory:YES];
    if ([files fileExistsAtPath:own.path]) return own;
    NSError *error = nil;
    // Так устроена и настоящая общая папка.
    if (![files createDirectoryAtURL:[own URLByAppendingPathComponent:@"Library/Caches" isDirectory:YES] withIntermediateDirectories:YES attributes:nil error:&error]) fault(@"папка взамен общей", error);
    atomic_fetch_add(&folders, 1);
    return own;
}

@implementation AdSkipRepair

+ (void)install {
    SEL ask = @selector(containerURLForSecurityApplicationGroupIdentifier:);
    hook(NSFileManager.class, ask, @"@@:@", ^id(IMP old) {
        return ^id(id files, NSString *group) {
            id real = ((id (*)(id, SEL, id))old)(files, ask, group);
            return real || !group.length ? real : home(group);
        };
    });
    snprintf(folder, sizeof folder, "/%s/", NSBundle.mainBundle.bundlePath.lastPathComponent.UTF8String);
    // Зовёт visit для всех уже загруженных файлов, а потом и для каждого нового.
    _dyld_register_func_for_add_image(visit);
}

+ (NSString *)about {
    return [NSString stringWithFormat:@"имя %@, связка ключей через нас %d раз, без чужой группы %d, своих папок взамен общих %d", NSBundle.mainBundle.bundleIdentifier, atomic_load(&places), atomic_load(&saved), atomic_load(&folders)];
}

@end
