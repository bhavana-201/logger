import { createContext } from "react";
import openDirectory from "./directory";
import { initialState, logReducer } from "./components/logReducer";
import { useReducer } from "react";
import { readHourFolder } from "./directory";
export const context = createContext();

export default function LogContext({ children }) {
    const [state, dispatch] = useReducer(logReducer, initialState);

    function pickFolder(files) {
        const { sortedTree, fileMap } = openDirectory(files);

        dispatch({
            type: "PICK_FOLDER",
            payload: { sortedTree, fileMap }
        })
        
        for (const [date, hrs_arr] of Object.entries(sortedTree)) {
            const promises = hrs_arr.map(hr => readHourFolder(date, hr, fileMap));
            const results =( async () => await Promise.all(promises))();
            results.then(logsArrays => {
                logsArrays.map(logs => {
                dispatch({
                    type: "APPEND_LOGS",
                    payload: logs
                })
            })
                
            });  
        }

    }

    return (
        <context.Provider value={{ state, pickFolder, dispatch }}>{children}</context.Provider>
    )

}
