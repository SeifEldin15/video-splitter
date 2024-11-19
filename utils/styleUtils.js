export const extractStyles = (style) => {
  return {
    outlineColor: style?.outlineColor || 'black',
    outlineWidth: style?.outlineWidth || '2px',
    textColor: style?.textColor || 'white',
    backgroundColor: style?.backgroundColor || 'transparent',
    // Preserve any other style properties
    ...style
  };
}; 