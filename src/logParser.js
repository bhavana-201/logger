import { nanoid } from "nanoid";
function logParser(log, name, date, hr) {
    const regex = /(\d{2}\/\d{2}\/\d{2}, \d{2}:\d{2}:\d{2}\.\d+)::(info|warn|error)::([\s\S]+?)(?=[\t\r\n]+\d{2}\/\d{2}\/\d{2}|$)/gm;
    const parsedLogs = [];
    for (const match of log.matchAll(regex)) {
        const headerMessage = match[3] || "";
        const jsonBlock = match[4] || "";
        parsedLogs.push({
            id: nanoid(5),
            timestamp: match[1],
            category: match[2],
            fileName: name,
            message: (headerMessage + jsonBlock).trim(),
            folderDay: date,
            folderHour: hr,
        });
    }

    return parsedLogs;
}
export default logParser;

/* return obj shape
{
  id:
  timestamp:  "2026-04-08T10:04:40.594",
  category:   "info",
  source:     "::Action Dispatched::",
  fileName:   "main.log",
  message:    "'USER_AWAY'",
  folderDay:  "08-Apr-2026",
  folderHour: "10-00"
}
*/

//split log bases on 