import React from 'react';

const EmojiOverlay = ({ emoji, fontSize }) => {
  return (
    <div
    className='emoji-overlay-remotion'
      style={{
        position: 'relative',
        bottom: '-30px',
        left: '50%',
        margin: '0 auto',
        transform: 'translateX(-50%)',
        fontSize: `${fontSize + 22}px` || '24px',
        fontFamily: 'Garamond',
        zIndex: 10, 
      }}
    >
      {emoji}
    </div>
  );
};

export default EmojiOverlay;