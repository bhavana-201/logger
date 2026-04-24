import logParser from "./logParser";

//filescanner.js - scan the root dir and create a folder tree
//setmore-log> then enter
function openDirectory(files) {
    let folderTree = {}
    const fileMap = new Map();
    for (const file_obj of Object.values(files)) {
        const parts = file_obj.webkitRelativePath.split('/');
        if (parts.length < 3) continue;
        const filename = parts[parts.length - 1];
        const hour = parts[parts.length - 2];
        const date = parts[parts.length - 3];

        const key = `${date}/${hour}`;

        if (!folderTree[date])
            folderTree[date] = new Set()
        folderTree[date].add(hour);

        if (!fileMap.has(key)) {
            fileMap.set(key, []);
        }
        fileMap.get(key).push(file_obj);

    }

    const sortedTree = {};
    const sortDays = Object.keys(folderTree).sort((a, b) => new Date(b) - new Date(a));
    console.log("Sorted days:", sortDays);
    for (const day of sortDays) {
        sortedTree[day] = Array.from(folderTree[day]).sort((a, b) => b.localeCompare(a))
    }

    return { sortedTree, fileMap }
}

async function readHourFolder(date, hr, fileMap) {
    const files = fileMap.get(`${date}/${hr}`)
    const results = [];
    for (const file of files) {
        if (file.size === 0) continue;
        const text = await file.text();
        const parsed = logParser(text, file.name, date, hr)
        results.push(...parsed)
    }
    return results;
}

export default openDirectory;
export { readHourFolder };