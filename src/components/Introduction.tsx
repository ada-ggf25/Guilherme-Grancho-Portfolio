import type { IconType } from "react-icons";
import { FaEnvelope, FaGithub, FaLinkedin, FaYoutube } from "react-icons/fa6";
import { SiGooglescholar } from "react-icons/si";
import { profiles, site } from "@/content/site";
import styles from "./Introduction.module.scss";

const contacts: { label: string; href: string; Icon: IconType }[] = [
  { label: "Email", href: `mailto:${site.email}`, Icon: FaEnvelope },
  { label: "Google Scholar", href: profiles.scholar, Icon: SiGooglescholar },
  { label: "GitHub", href: profiles.github, Icon: FaGithub },
  { label: "LinkedIn", href: profiles.linkedin, Icon: FaLinkedin },
  { label: "YouTube", href: profiles.youtube, Icon: FaYoutube },
];

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function Introduction() {
  return (
    <div className={styles.introduction}>
      <h1>{site.name}</h1>
      <p>
        I’m a research fellow at the Harvard School of Engineering and Applied
        Sciences.
      </p>
      <p>
        I hold an{" "}
        <a href="https://www.imperial.ac.uk/study/courses/postgraduate-taught/applied-computational-science/">
          MSc in Applied Computational Science and Engineering
        </a>{" "}
        from Imperial College London and a{" "}
        <a href="https://tecnico.ulisboa.pt/en/education/courses/undergraduate-programmes/engineering-physics/">
          BSc in Engineering Physics
        </a>{" "}
        from Instituto Superior Técnico in Lisbon.
      </p>
      <p>
        If you fancy any of my work and have some interesting ideas in similar
        directions, feel free to email me. Or, if you just want to chat about
        running, martial arts or endurance sports, then you should definitely{" "}
        <a href={`mailto:${site.email}`}>email me</a>.
      </p>
      <ul className={styles.contacts}>
        {contacts.map(({ label, href, Icon }) => (
          <li key={label}>
            <a href={href} aria-label={label} title={label}>
              <Icon aria-hidden />
            </a>
          </li>
        ))}
      </ul>
      <p className={styles.updated}>
        Last updated{" "}
        <time dateTime={site.lastUpdated}>
          {dateFormat.format(new Date(site.lastUpdated))}
        </time>
      </p>
    </div>
  );
}
