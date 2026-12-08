// Experience rows: React Bits FlowingMenu with the number, the company and the years. The band that
// sweeps a row on hover scrolls the role, with a company-logo slot between repeats: a Skullet
// skeleton for now, looping its shimmer, until the logos arrive.
import { SkeletonBox } from 'skullet/react';
import 'skullet/styles.css';
import FlowingMenu from './FlowingMenu';

type Job = { company: string; role: string; years: string };

export function ExperienceMenu({ jobs }: { jobs: Job[] }) {
  return (
    <FlowingMenu
      items={jobs.map(({ company, role, years }) => ({
        text: company,
        meta: years,
        marquee: (
          <>
            {role}
            <SkeletonBox className="about-jobs-logo" width="1.6em" height="1.6em" radius="50%" />
          </>
        ),
      }))}
      showIndex
      align="left"
      ariaLabel="Experience"
      className="about-jobs"
      style={{ '--rows': jobs.length }}
      bgColor="transparent"
      textColor="#ffffff"
      marqueeTextColor="#000000"
    />
  );
}
