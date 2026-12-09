import React from 'react';
import { Composition } from 'remotion';
import { DemoVideo } from './DemoVideo.tsx';
import { ShortCockpit, SHORT_FRAMES } from './ShortCockpit.tsx';
import { ShortSimulation, SIM_SHORT_FRAMES } from './ShortSimulation.tsx';
import { ShortSituation, situationFrames, situationIds } from './ShortSituation.tsx';
import { ShortReadiness, READINESS_FRAMES } from './ShortReadiness.tsx';
import { ShortParking, PARKING_FRAMES } from './ShortParking.tsx';
import { ShortNarrated, NARR_TOTAL_FRAMES } from './ShortNarrated.tsx';
import { ShortAvatar, AVATAR_TOTAL_FRAMES } from './ShortAvatar.tsx';
import { ShortExaminerEp1, EP1_TOTAL_FRAMES } from './ShortExaminerEp1.tsx';
import { ShortExaminerEp1Answer, EP1ANS_TOTAL_FRAMES } from './ShortExaminerEp1Answer.tsx';
import { RoundaboutExplainer, RB_TOTAL_FRAMES } from './RoundaboutExplainer.tsx';
import { ShortExaminerEp3, EP3_TOTAL_FRAMES } from './ShortExaminerEp3.tsx';
import { ShortExaminerEp3Answer, EP3ANS_TOTAL_FRAMES } from './ShortExaminerEp3Answer.tsx';
import { FPS, TOTAL_FRAMES } from './timings.ts';
import { Tutorial, tutorialFrames } from './Tutorial.tsx';
import { Reel } from './reel/Reel.tsx';
import { listReels } from './reel/registry.ts';

export const Root: React.FC = () => (
  <>
    {(['de', 'en'] as const).map((lang) => (
      <Composition
        key={lang}
        id={`demo-${lang}`}
        component={DemoVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ lang }}
      />
    ))}
    {(['de', 'en'] as const).map((lang) => (
      <Composition
        key={`short-${lang}`}
        id={`short-cockpit-${lang}`}
        component={ShortCockpit}
        durationInFrames={SHORT_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ lang }}
      />
    ))}
    {(['de', 'en'] as const).map((lang) => (
      <Composition
        key={`readiness-${lang}`}
        id={`short-readiness-${lang}`}
        component={ShortReadiness}
        durationInFrames={READINESS_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ lang }}
      />
    ))}
    {(['de', 'en'] as const).map((lang) => (
      <Composition
        key={`parking-${lang}`}
        id={`short-parking-${lang}`}
        component={ShortParking}
        durationInFrames={PARKING_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ lang }}
      />
    ))}
    {(['de', 'en'] as const).map((lang) => (
      <Composition
        key={`narrated-${lang}`}
        id={`short-narrated-${lang}`}
        component={ShortNarrated}
        durationInFrames={NARR_TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ lang }}
      />
    ))}
    <Composition
      id="short-avatar-en"
      component={ShortAvatar}
      durationInFrames={AVATAR_TOTAL_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{ lang: 'en' as const }}
    />
    <Composition
      id="examiner-ep1-quiz"
      component={ShortExaminerEp1}
      durationInFrames={EP1_TOTAL_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="examiner-ep1-answer"
      component={ShortExaminerEp1Answer}
      durationInFrames={EP1ANS_TOTAL_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="examiner-ep3-quiz"
      component={ShortExaminerEp3}
      durationInFrames={EP3_TOTAL_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="examiner-ep3-answer"
      component={ShortExaminerEp3Answer}
      durationInFrames={EP3ANS_TOTAL_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
    {(['de', 'en'] as const).map((lang) => (
      <Composition
        key={`rb-${lang}`}
        id={`roundabout-${lang}`}
        component={RoundaboutExplainer}
        durationInFrames={RB_TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ lang }}
      />
    ))}
    {(['de', 'en'] as const).map((lang) => (
      <Composition
        key={`short-sim-${lang}`}
        id={`short-sim-${lang}`}
        component={ShortSimulation}
        durationInFrames={SIM_SHORT_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ lang }}
      />
    ))}
    {situationIds().flatMap((id) => (['de', 'en'] as const).map((lang) => (
      <Composition
        key={`sit-${id}-${lang}`}
        id={`sit-${id}-${lang}`}
        component={ShortSituation}
        durationInFrames={situationFrames(id, lang)}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ id, lang }}
      />
    )))}
    {(['de', 'en'] as const).map((lang) => (
      <Composition
        key={`tutorial-${lang}`}
        id={`tutorial-${lang}`}
        component={Tutorial}
        durationInFrames={tutorialFrames(lang)}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ lang }}
      />
    ))}
    {/* data-driven reels: content/reels/<slug>.json -> reel-<slug>-<lang> (plus the episode's legacyId, e.g. why-drivede-<lang>) */}
    {listReels().flatMap((r) => r.ids.map((id) => (
      <Composition
        key={id}
        id={id}
        component={Reel}
        durationInFrames={r.frames}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ slug: r.slug, lang: r.lang }}
      />
    )))}
  </>
);
