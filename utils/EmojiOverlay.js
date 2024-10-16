import React from 'react';

const EmojiOverlay = ({ emoji, fontSize }) => {
  return (
    <div
    className='emoji-overlay-remotion'
      style={{
        position: 'absolute',
        top: '-110px',
        left: '50%',
        transform: 'translateX(-50%)',
        fontSize: `${fontSize + 25}px` || '24px',
        fontFamily: 'Garamond',
        zIndex: 10, // Ensure it's above other elements
      }}
    >
      {emoji}
    </div>
  );
};

export default EmojiOverlay;