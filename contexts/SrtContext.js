import React, { createContext, useContext, useState } from 'react';

const SrtContext = createContext();

export function SrtProvider({ children }) {
  const [srtData, setSrtData] = useState({
    parsedSubtitles: [],
    srtContent: '',
    transcriptionMethod: 'transcribe',
    transcriptionType: 'sentence',
    chunkLength: 10,
  });

  const updateSrtData = (newData) => {
    setSrtData((prevData) => ({ ...prevData, ...newData }));
  };

  return (
    <SrtContext.Provider value={{ srtData, updateSrtData }}>
      {children}
    </SrtContext.Provider>
  );
}

export function useSrt() {
  return useContext(SrtContext);
}