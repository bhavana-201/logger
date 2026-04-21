import { VirtualTable, DatePicker, Field, Calendar, Box, InformationIcon } from "@adaptavant/eds-core"
import { useContext, useMemo } from "react";
import { context } from "../logContext";

const columnsDef = [
  //{ header: "Date", accessorKey: "folderDay", size: 150, enableResizing: false },
  { header: "TimeStamp", accessorKey: "timestamp", size: 200, enableResizing: false },
  { header: "File Name", accessorKey: "fileName", size: 250, enableResizing: false },
  { header: "Category", accessorKey: "category", size: 150, enableResizing: false },
  { header: "Message", accessorKey: "message", size: 500, enableResizing: false, cell : ({ row }) => {
    const message = row.original.message;
    if(message.length > 100){
      return message.slice(0,100) + " ...";
    }
    return message;
  } },
];


export default function LogTable({ logs }) {
  const { state, dispatch } = useContext(context);
  const selectedDate = state.selectedDate;
  const searchQuery = state.searchQuery;


  const filteredbyDateLogs = useMemo(() => {
    if (!selectedDate) {
      console.log(logs)
      return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }
    const matchDate = selectedDate.toDateString();
    return logs.filter((log) => {
      const folDate = new Date(log.folderDay);
      return folDate.toDateString() === matchDate;
    });
  }, [logs, selectedDate]);

  const filteredLogs = useMemo(() => {
    if (!searchQuery) {
      return filteredbyDateLogs;
    }
    const query = searchQuery.toLowerCase();
    return filteredbyDateLogs.filter(log => {
      if (log.fileName.toLowerCase().includes(query) || log.category.toLowerCase().includes(query)) {
        return log;
      }
    });
  }, [searchQuery, filteredbyDateLogs]);

  return (
    <>
      <Field label="Select a date" style={{ width: '10rem' }}>
        <DatePicker
          style={{ width: '10rem' }}
          calendar={({ close }) => (
            <Calendar
              initialFocus={true}
              onValueChange={(selectedDate) => {
                dispatch({ type: "SELECT_DATE", payload: selectedDate });
                close();
              }}
              value={selectedDate}
              size="small"
            />
          )}
          formattedValue={selectedDate ? selectedDate.toDateString() : "All Dates"}
        />
      </Field>
      <Box className="flex align-center mt-3">
        <VirtualTable classNames={{
          header: "sticky top-0 z-10",
          headerCell: "bg-palette-violet-background",
        }} columns={columnsDef} data={filteredLogs} emptyTemplate={<FallBackTemplate />}
          rowHeight={50}
          containerHeight={600}
          overscanRowCount={8} />
      </Box>
    </>
  )
}
function FallBackTemplate() {
  return (
    <Box className="flex justify-center text-center p-4 h-[200px]">
      <Box className="flex flex-col items-center justify-center">
        <InformationIcon size="16" />
        <p className="text-primary">No data to display</p>
      </Box>
    </Box>
  );
};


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

//1. if no search query then the table should show all logs of the selected date
//  and if not date is selected then show all logs.
// also need a way for users to clear the date and show all logs
// errors - 
// done - 1. its not ahowing 17th logs - soooooo sed brother
// done - how is the date sorting??????? - sry im dumb - the sort is obv asc or desc and 17 is mid so my bad