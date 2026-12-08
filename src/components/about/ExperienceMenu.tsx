// Experience rows: React Bits FlowingMenu with the number, the company in React Bits GradientText,
// and the years; the band that sweeps a row on hover scrolls the role.
import FlowingMenu from './FlowingMenu';
import GradientText from './GradientText';

type Job = { company: string; role: string; years: string };

export function ExperienceMenu({ jobs, colors }: { jobs: Job[]; colors: string[] }) {
  return (
    <FlowingMenu
      items={jobs.map(({ company, role, years }) => ({
        text: <GradientText colors={colors}>{company}</GradientText>,
        meta: years,
        marquee: role,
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
