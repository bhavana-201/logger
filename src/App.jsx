import './App.css'
import SearchBar from './components/SearchBar';
import LogTable from './components/LogTable';
import { context } from './logContext';
import { useContext } from 'react';
import { Field, PageHeader } from "@adaptavant/eds-core";
function App() {
  const { state, pickFolder } = useContext(context);

  return (
    <div className='page-container'>

      <PageHeader classNames={{
        start: "flex flex-col items-start ",
        center: "flex flex-col items-center",
        end: "flex flex-col items-end ",
      }}
        start={<p>Log Viewer</p>}
        center={<SearchBar />}
        end={<Field>
          <label>
            <span className="file-button">Choose folder</span>
            <input id="fileInput" type='file' className='file-input' webkitdirectory="true" onChange={(e) => pickFolder(e.target.files)} />
          </label>
        </Field>}
      />
      <div className='content'>
        <LogTable logs={state.logs} />
      </div>
    </div>
  )
}

export default App
