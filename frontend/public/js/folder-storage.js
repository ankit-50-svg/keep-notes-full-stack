(function () {
    function normalize(folders) {
        let changed = !Array.isArray(folders);
        const validFolders = (Array.isArray(folders) ? folders : []).filter(function (folder) {
            return folder && typeof folder === "object";
        });
        if (Array.isArray(folders) && validFolders.length !== folders.length) changed = true;

        const normalized = validFolders.map(function (folder) {
            const hasNotes = Array.isArray(folder.notes);
            const validNotes = hasNotes
                ? folder.notes.filter(note => note && typeof note === "object")
                : [];
            if (hasNotes && validNotes.length !== folder.notes.length) changed = true;
            if (!hasNotes || Object.prototype.hasOwnProperty.call(folder, "note") ||
                folder.parentId === undefined) {
                changed = true;
            }

            const legacyContent = typeof folder.note === "string" ? folder.note : "";
            const notes = hasNotes
                ? validNotes.map(function (note, index) {
                    return {
                        ...note,
                        id: note.id ?? `note-${folder.id}-${index}`,
                        title: String(note.title || "Untitled"),
                        body: String(note.body ?? note.content ?? ""),
                        color: note.color || folder.color || "white"
                    };
                })
                : (legacyContent.trim() ? [{
                    id: `legacy-${folder.id}`,
                    title: folder.name || "Untitled",
                    body: legacyContent,
                    color: folder.color || "white"
                }] : []);

            const result = {
                ...folder,
                parentId: folder.parentId ?? null,
                notes
            };
            delete result.note;
            return result;
        });

        return { folders: normalized, changed };
    }

    function collectSubtree(folders, rootId) {
        const includedIds = new Set([String(rootId)]);
        let changed = true;

        while (changed) {
            changed = false;
            folders.forEach(function (folder) {
                if (folder.parentId != null &&
                    includedIds.has(String(folder.parentId)) &&
                    !includedIds.has(String(folder.id))) {
                    includedIds.add(String(folder.id));
                    changed = true;
                }
            });
        }

        return folders.filter(folder => includedIds.has(String(folder.id)));
    }

    function mergeRestored(existingFolders, restoredFolders) {
        const existing = normalize(existingFolders).folders;
        const incoming = normalize(restoredFolders).folders;
        const usedIds = new Set(existing.map(folder => String(folder.id)));
        const remappedIds = new Map();
        let nextId = Date.now();

        incoming.forEach(function (folder) {
            let id = folder.id;
            if (usedIds.has(String(id))) {
                while (usedIds.has(String(nextId))) nextId += 1;
                id = nextId;
                nextId += 1;
            }
            usedIds.add(String(id));
            remappedIds.set(String(folder.id), id);
        });

        return existing.concat(incoming.map(function (folder) {
            const parentKey = folder.parentId == null ? null : String(folder.parentId);
            const parentExists = parentKey !== null &&
                existing.some(item => String(item.id) === parentKey);

            return {
                ...folder,
                id: remappedIds.get(String(folder.id)),
                parentId: parentKey === null
                    ? null
                    : (remappedIds.get(parentKey) ??
                        (parentExists ? folder.parentId : null))
            };
        }));
    }

    window.KeepNotesFolders = { normalize, collectSubtree, mergeRestored };
})();
