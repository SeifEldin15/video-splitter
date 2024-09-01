import React from 'react';
import {Composition} from 'remotion';
import {MyComposition2} from '../components/MyComposition2';

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="Empty"
        // Import the component and add the properties you had in the `<Player>` before
        component={MyComposition2}
        durationInFrames={60}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};