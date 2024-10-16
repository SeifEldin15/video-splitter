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