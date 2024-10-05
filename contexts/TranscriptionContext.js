import React, { createContext, useContext, useState } from 'react';

const TranscriptionContext = createContext();

export const TranscriptionProvider = ({ children }) => {
  const [transcriptionType, setTranscriptionType] = useState('sentence');
  const [chunkLength, setChunkLength] = useState(4);

  return (
    <TranscriptionContext.Provider
      value={{
        transcriptionType,
        setTranscriptionType,
        chunkLength,
        setChunkLength,
      }}
    >
      {children}
    </TranscriptionContext.Provider>
  );
};

export const useTranscription = () => useContext(TranscriptionContext);
