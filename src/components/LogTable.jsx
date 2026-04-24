import { DatePicker, Field, Calendar, Box, Text, InformationIcon, Button } from "@adaptavant/eds-core"
import { useContext, useMemo, useRef } from "react";
import { useVirtualizer } from '@tanstack/react-virtual';
import { context } from "../logContext";

export default function LogTable({ logs }) {
  const { state, dispatch } = useContext(context);
  const selectedDate = state.selectedDate;
  const searchQuery = state.searchQuery;
  const parentRef = useRef(null);
  
  const sortedLogs = useMemo(() => {
    return [...logs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [logs]);

  const filteredbyDateLogs = useMemo(() => {
    if (!selectedDate) {
      return sortedLogs;
    }
    const matchDate = selectedDate.toDateString();
    return sortedLogs.filter((log) => {
      const folDate = new Date(log.folderDay);
      return folDate.toDateString() === matchDate;
    });
  }, [sortedLogs, selectedDate]);

  const filteredLogs = useMemo(() => {
    if (!searchQuery) return filteredbyDateLogs;
    const query = searchQuery.toLowerCase();
    return filteredbyDateLogs.filter(log =>
      log.fileName.toLowerCase().includes(query) ||
      log.category.toLowerCase().includes(query)
    );
  }, [searchQuery, filteredbyDateLogs]);

  const rowVirtualizer = useVirtualizer({
    count: filteredLogs.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
    overscan: 6,
  });

  const columnsDef = useMemo(() => ([
    // { header: "Date", accessorKey: "folderDay", size: 150, enableResizing: false },
    { header: "TimeStamp", accessorKey: "timestamp", size: 250, enableResizing: false },
    { header: "File Name", accessorKey: "fileName", size: 300, enableResizing: false },
    { header: "Category", accessorKey: "category", size: 180, enableResizing: false },
    {
      header: "Message",
      accessorKey: "message",
      size: 600,
      enableResizing: false,
      cell: ({ getValue }) => {
        const msg = getValue();
        return <Text className="text-sm whitespace-pre-wrap break-words">{msg}</Text>;
      }
    },
  ]), []);

  return (
    <>
      <Field label="Select a date" labelVisibility="hidden" style={{ display: 'flex', flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: "15px" }}>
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
        <Button variant="accentSecondary" className="text-positive-secondary border-secondary hover:bg-positive-hover" onClick={() => dispatch({ type: "SELECT_DATE", payload: null })}>Show all Logs</Button>
      </Field >

      <Box className="w-full mt-3">
        <div
          ref={parentRef}
          className="overflow-auto border border-secondary rounded"
          style={{ height: '600px' }}
        >
          {filteredLogs.length === 0 ? (
            <FallBackTemplate />
          ) : (
            <table className="table-auto w-full">
              <thead className="sticky top-0 z-10 bg-palette-violet-background">
                <tr>
                  {columnsDef.map((col) => (
                    <th
                      key={col.accessorKey}
                      className="bg-palette-violet-background text-left p-3  border-b border-secondary"
                      style={{ width: col.size }}
                    >
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody
                style={{
                  height: `${rowVirtualizer.getTotalSize()}px`,
                  position: 'relative',
                }}
              >

                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const log = filteredLogs[virtualRow.index];
                  return (
                    <tr
                      key={virtualRow.index}
                      data-index={virtualRow.index}
                      ref={rowVirtualizer.measureElement}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                      className="text-body-14 border-b border-secondary"
                    >
                      {columnsDef.map((col) => (
                        <td
                          key={col.accessorKey}
                          className="p-3"
                          style={{ width: col.size }}
                        >
                          {col.cell ? (
                            col.cell({ getValue: () => log[col.accessorKey] })
                          ) : (
                            <Text className="text-body-14">{log[col.accessorKey]}</Text>
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Box>
    </>
  );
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
}