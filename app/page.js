'use client';
import React from 'react';
import MegaEditorOld from './megaeditorold/page';
import { SrtProvider } from '../contexts/SrtContext';

const page = () => {
  return (
    <>
      <SrtProvider>
        <MegaEditorOld />
      </SrtProvider>
    </>
  );
};

export default page;
