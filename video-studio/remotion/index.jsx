import React from 'react';
import {AbsoluteFill, Composition, interpolate, registerRoot, useCurrentFrame} from 'remotion';

const Intro = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 20], [0, 1], {extrapolateRight: 'clamp'});
  const translateY = interpolate(frame, [0, 25], [35, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: 'linear-gradient(150deg, #071c3f, #0879d1)', color: 'white', alignItems: 'center', justifyContent: 'center', fontFamily: 'Tahoma, sans-serif', direction: 'rtl'}}>
      <div style={{opacity, transform: `translateY(${translateY}px)`, textAlign: 'center'}}>
        <div style={{fontSize: 110, fontWeight: 800}}>بیوپاد</div>
        <div style={{fontSize: 40, marginTop: 24}}>هر روز، یک قدم بهتر</div>
      </div>
    </AbsoluteFill>
  );
};

const Root = () => <Composition id="BiopadIntro" component={Intro} durationInFrames={150} fps={30} width={1080} height={1920} />;
registerRoot(Root);
