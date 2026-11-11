/**
 * @file about-us story column with standards, photo, and quote.
 */

import Image from "next/image";
import type { ReactElement } from "react";
import type { AboutUsPageViewModel } from "@/contracts/about-us/aboutUsPage";
import { Container } from "../../atoms/Container";
import { AboutUsStandardItem } from "../../molecules/about-us/AboutUsStandardItem";

function StoryBlock(props: {
  title: string;
  paragraphs: string[];
}): ReactElement {
  return (
    <div className="about-us-story__block">
      <h2>{props.title}</h2>
      {props.paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 32)}>{paragraph}</p>
      ))}
    </div>
  );
}

/**
 * Renders the about-us narrative, standards, photo, and closing quote.
 *
 * @param props - Story fields from the about-us view model.
 */
export function AboutUsStory(
  props: Omit<AboutUsPageViewModel, "hero">,
): ReactElement {
  return (
    <section className="section about-us-story" aria-label="Story">
      <Container className="about-us-story__inner">
        <div className="about-us-story__layout">
          <div className="about-us-story__copy">
            <StoryBlock
              title={props.whoWeAre.title}
              paragraphs={props.whoWeAre.paragraphs}
            />
            <StoryBlock
              title={props.mission.title}
              paragraphs={props.mission.paragraphs}
            />
            <div className="about-us-story__block about-us-story__block--standards">
              <h2>{props.standards.title}</h2>
              <ul className="about-us-story__standards">
                {props.standards.items.map((item) => (
                  <AboutUsStandardItem key={item.title} item={item} />
                ))}
              </ul>
            </div>
            <blockquote className="about-us-story__quote">
              <p>{`"${props.quote}"`}</p>
            </blockquote>
          </div>
          <figure className="about-us-story__figure">
            <Image
              className="about-us-story__photo"
              src={props.storyImageSrc}
              alt={props.storyImageAlt}
              width={720}
              height={960}
            />
          </figure>
        </div>
      </Container>
    </section>
  );
}
