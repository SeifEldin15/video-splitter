// components/GamePresetsSlider.js
import React from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { FiChevronRight, FiChevronLeft } from 'react-icons/fi';

const CustomArrow = ({ direction, onClick }) => {
  const isLeft = direction === 'left';
  return (
    <button
      onClick={onClick}
      className={`absolute top-1/2 -translate-y-1/2 ${isLeft ? 'left-2' : 'right-2'} custom-slider-btn
                  z-10 bg-opacity-50 hover:bg-opacity-75 transition-all 
                  rounded-full p-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
      aria-label={isLeft ? 'Previous' : 'Next'}
    >
      {isLeft ? (
        <FiChevronLeft className="" />
      ) : (
        <FiChevronRight className="" />
      )}
    </button>
  );
};


const GamePresetsSlider = ({ selectedPreset, handlePresetSelect }) => {

  const gamePresets = [
    {
      name: 'Castle Mine 1',
      aspectRatio: '16:9',
      url: '/presets/webm/Castle_Mine_1.webm',
      thumbnail: '/presets/gif/Castle_Mine_1.gif',
    },
    {
      name: 'Castle Mine 2',
      aspectRatio: '16:9',
      url: '/presets/webm/Castle_Mine_2.webm',
      thumbnail: '/presets/gif/Castle_Mine_2.gif',
    },
    {
      name: 'Castle Mine 3',
      aspectRatio: '16:9',
      url: '/presets/webm/Castle_Mine_3.webm',
      thumbnail: '/presets/gif/Castle_Mine_3.gif',
    },
    {
      name: 'Castle Mine 4',
      aspectRatio: '16:9',
      url: '/presets/webm/Castle_Mine_4.webm',
      thumbnail: '/presets/gif/Castle_Mine_4.gif',
    },
    {
      name: 'Edge Run Mine 1',
      aspectRatio: '16:9',
      url: '/presets/webm/Edge_Run_Mine_1.webm',
      thumbnail: '/presets/gif/Edge_Run_Mine_1.gif',
    },
    {
      name: 'Edge Run Mine 2',
      aspectRatio: '16:9',
      url: '/presets/webm/Edge_Run_Mine_2.webm',
      thumbnail: '/presets/gif/Edge_Run_Mine_2.gif',
    },
    {
      name: 'Edge Run Mine 3',
      aspectRatio: '16:9',
      url: '/presets/webm/Edge_Run_Mine_3.webm',
      thumbnail: '/presets/gif/Edge_Run_Mine_3.gif',
    },
    {
      name: 'GTA Mclaren 1',
      aspectRatio: '16:9',
      url: '/presets/webm/GTA_Mclaren_1.webm',
      thumbnail: '/presets/gif/GTA_Mclaren_1.gif',
    },
    {
      name: 'GTA Mclaren 2',
      aspectRatio: '16:9',
      url: '/presets/webm/GTA_Mclaren_2.webm',
      thumbnail: '/presets/gif/GTA_Mclaren_2.gif',
    },
    {
      name: 'GTA Mclaren 3',
      aspectRatio: '16:9',
      url: '/presets/webm/GTA_Mclaren_3.webm',
      thumbnail: '/presets/gif/GTA_Mclaren_3.gif',
    },
    {
      name: 'Garden Mine 1',
      aspectRatio: '16:9',
      url: '/presets/webm/Garden_Mine_1.webm',
      thumbnail: '/presets/gif/Garden_Mine_1.gif',
    },
    {
      name: 'Graden Mine 2',
      aspectRatio: '16:9',
      url: '/presets/webm/Graden_Mine_2.webm',
      thumbnail: '/presets/gif/Graden_Mine_2.gif',
    },
    {
      name: 'Graden Mine 20 sec',
      aspectRatio: '16:9',
      url: '/presets/webm/Graden_Mine_20_sec.webm',
      thumbnail: '/presets/gif/Graden_Mine_20_sec.gif',
    },
    {
      name: 'Graden Mine 3',
      aspectRatio: '16:9',
      url: '/presets/webm/Graden_Mine_3.webm',
      thumbnail: '/presets/gif/Graden_Mine_3.gif',
    },
    {
      name: 'Lava Mine 1',
      aspectRatio: '16:9',
      url: '/presets/webm/Lava_Mine_1.webm',
      thumbnail: '/presets/gif/Lava_Mine_1.gif',
    },
    {
      name: 'Lava Mine 2',
      aspectRatio: '16:9',
      url: '/presets/webm/Lava_Mine_2.webm',
      thumbnail: '/presets/gif/Lava_Mine_2.gif',
    },
    {
      name: 'Lava Mine 3',
      aspectRatio: '16:9',
      url: '/presets/webm/Lava_Mine_3.webm',
      thumbnail: '/presets/gif/Lava_Mine_3.gif',
    },
    {
      name: 'Lava Mine 4',
      aspectRatio: '16:9',
      url: '/presets/webm/Lava_Mine_4.webm',
      thumbnail: '/presets/gif/Lava_Mine_4.gif',
    },
    {
      name: 'Mobile Game 1',
      aspectRatio: '16:9',
      url: '/presets/webm/Mobile_Game_1.webm',
      thumbnail: '/presets/gif/Mobile_Game_1.gif',
    },
    {
      name: 'Mobile Game 2',
      aspectRatio: '16:9',
      url: '/presets/webm/Mobile_Game_2.webm',
      thumbnail: '/presets/gif/Mobile_Game_2.gif',
    },
    {
      name: 'Mobile Game 3',
      aspectRatio: '16:9',
      url: '/presets/webm/Mobile_Game_3.webm',
      thumbnail: '/presets/gif/Mobile_Game_3.gif',
    },
    {
      name: 'Ocean Mine 1',
      aspectRatio: '16:9',
      url: '/presets/webm/Ocean_Mine_1.webm',
      thumbnail: '/presets/gif/Ocean_Mine_1.gif',
    },
    {
      name: 'Ocean Mine 2',
      aspectRatio: '16:9',
      url: '/presets/webm/Ocean_Mine_2.webm',
      thumbnail: '/presets/gif/Ocean_Mine_2.gif',
    },
    {
      name: 'Ocean Mine 30 sec',
      aspectRatio: '16:9',
      url: '/presets/webm/Ocean_Mine_30_sec.webm',
      thumbnail: '/presets/gif/Ocean_Mine_30_sec.gif',
    },
    {
      name: 'Ocean Mines 3',
      aspectRatio: '16:9',
      url: '/presets/webm/Ocean_Mines_3.webm',
      thumbnail: '/presets/gif/Ocean_Mines_3.gif',
    },
    {
      name: 'Santa Subway 1',
      aspectRatio: '16:9',
      url: '/presets/webm/Santa_Subway_1.webm',
      thumbnail: '/presets/gif/Santa_Subway_1.gif',
    },
    {
      name: 'Santa Subway 2',
      aspectRatio: '16:9',
      url: '/presets/webm/Santa_Subway_2.webm',
      thumbnail: '/presets/gif/Santa_Subway_2.gif',
    },
    {
      name: 'Santa Subway 3',
      aspectRatio: '16:9',
      url: '/presets/webm/Santa_Subway_3.webm',
      thumbnail: '/presets/gif/Santa_Subway_3.gif',
    },
    {
      name: 'Snow Subway 1',
      aspectRatio: '16:9',
      url: '/presets/webm/Snow_Subway_1.webm',
      thumbnail: '/presets/gif/Snow_Subway_1.gif',
    },
    {
      name: 'Snow Subway 2',
      aspectRatio: '16:9',
      url: '/presets/webm/Snow_Subway_2.webm',
      thumbnail: '/presets/gif/Snow_Subway_2.gif',
    },
    {
      name: 'Snow Subway 3',
      aspectRatio: '16:9',
      url: '/presets/webm/Snow_Subway_3.webm',
      thumbnail: '/presets/gif/Snow_Subway_3.gif',
    },
    {
      name: 'Snow Subway 30 sec',
      aspectRatio: '16:9',
      url: '/presets/webm/Snow_Subway_30_sec.webm',
      thumbnail: '/presets/gif/Snow_Subway_30_sec.gif',
    },
    {
      name: 'Town Subway 1',
      aspectRatio: '16:9',
      url: '/presets/webm/Town_Subway_1.webm',
      thumbnail: '/presets/gif/Town_Subway_1.gif',
    },
    {
      name: 'Town Subway 2',
      aspectRatio: '16:9',
      url: '/presets/webm/Town_Subway_2.webm',
      thumbnail: '/presets/gif/Town_Subway_2.gif',
    },
    {
      name: 'Town Subway 20 Sec',
      aspectRatio: '16:9',
      url: '/presets/webm/Town_Subway_20_Sec.webm',
      thumbnail: '/presets/gif/Town_Subway_20_Sec.gif',
    },
  ];

  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 4,
    slidesToScroll: 2,
    prevArrow: <CustomArrow direction="left" />,
    nextArrow: <CustomArrow direction="right" />,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  return (
    <div className="relative">
      <Slider {...settings}>
        {gamePresets.map((preset) => (
          <div key={preset.name} className="px-2 ml-6">
            <button
              onClick={() => handlePresetSelect(preset)}
              className={`flex flex-col items-center text-center justify-center p-2 border-2 rounded-lg transition-colors duration-200 w-[150px] ml-[-3px] ${
                selectedPreset?.name === preset.name ? 'custom-border' : 'custom-border'
              }`}
            >
              <img
                src={preset.thumbnail}
                alt={preset.name}
                className="w-full h-20 object-cover rounded mb-2"
              />
              <span className="text-sm font-medium text-center">{preset.name}</span>
            </button>
          </div>
        ))}
      </Slider>
    </div>
  );
};

export default GamePresetsSlider;