'use client';
import React from 'react';
import MegaEditor2 from '../megaeditorold/page';
import { TranscriptionProvider } from '../../contexts/TranscriptionContext';

const page = () => {
  return (
    <>
      <TranscriptionProvider>
        <MegaEditor2 />
      </TranscriptionProvider>
    </>
  );
};

export default page;
