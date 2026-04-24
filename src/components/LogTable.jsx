import { VirtualTable, DatePicker, Field, Calendar, Box, Text, IconButton, InformationIcon, ExpandIcon, Modal, ModalHeader, ModalContent, Heading, Button, Table } from "@adaptavant/eds-core"
import { useContext, useMemo, useState } from "react";
import { context } from "../logContext";

export default function LogTable({ logs }) {
  const { state, dispatch } = useContext(context);
  const selectedDate = state.selectedDate;
  const searchQuery = state.searchQuery;
  const [selectedLog, setSelectedLog] = useState(null);
  const pagination = { pageSize: 10 };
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
      cell: ({ getValue, row }) => {
        const msg = getValue();
        if (!msg || msg.length <= 50) {
          return <Text className="text-sm font-mono">{msg}</Text>;
        }
        return (
          <Box className="flex items-center gap-2 w-full">
            <Text className="flex-1 text-sm font-mono truncate">
              {`${msg.substring(0, 50)}...`}
            </Text>
            <IconButton
              icon={ExpandIcon}
              size="small"
              variant="neutralTertiary"
              onClick={() => setSelectedLog(row.original)}
              aria-label="View full message"
            />
          </Box>
        );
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
        <VirtualTable
          classNames={{
            table: "table-auto",
         
            header: "sticky top-0 z-10",
            headerCell: "bg-palette-violet-background",
          }}
          columns={columnsDef}
          data={filteredLogs}
          emptyTemplate={<FallBackTemplate />}
          rowHeight={50}
          containerHeight={600}
          overscanRowCount={8}
        />
        {/* <Table columns={columnsDef}
          data={filteredLogs}
          emptyTemplate={<FallBackTemplate />} pagination={pagination} /> */}

      </Box>

      <Modal
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        closeButtonProps={{ label: "Close", onClick: () => setSelectedLog(null) }}
        titleId="log-message-title"
        descriptionId="log-message-desc"
        size={600}
      >
        <ModalHeader>
          <Heading as="h3" className="text-heading-16 font-stronger" id="log-message-title">
            {selectedLog?.fileName}
          </Heading>
        </ModalHeader>
        <ModalContent>
          <Text className="text-xs text-secondary mb-2" id="log-message-desc">
            {selectedLog?.timestamp} · {selectedLog?.category}
          </Text>
          <Text className="text-body-*  text-body-14 ">
            {selectedLog?.message}
          </Text>
        </ModalContent>
      </Modal>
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