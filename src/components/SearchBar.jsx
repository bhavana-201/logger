import { SearchInput, Field } from "@adaptavant/eds-core"
import { useContext } from "react"
import { context } from "../logContext"
export default function SearchBar() {
    const {state, dispatch} = useContext(context)

    function handleInput(e){
        console.log(e.target.value)
        dispatch({type:"SET_SEARCH", payload:e.target.value})
    }
    function handleClear() {
        dispatch({type:"SET_SEARCH", payload:""})
    }
    return(<Field size="large">
        <SearchInput placeholder="Search here..." value={state.searchQuery} onChange={handleInput} onClear={handleClear} />
    </Field>)
};

//whats happening is when adEnd is clicked the onChange is not triggered
// coz its handled internally
// you can use onClear - done