/**
 * @file prose articles or paragraph blocks for inner pages.
 */

import { Fragment, type ReactElement } from "react";
import { Container } from "../../atoms/Container";

const LABELED_PARAGRAPH_SPLIT = ": ";

function proseArticleClass(sectionId: string): string {
  if (sectionId === "intro") {
    return "prose-section__article prose-section__article--intro";
  }
  if (sectionId === "standards") {
    return "prose-section__article prose-section__article--standards";
  }
  return "prose-section__article";
}

function renderLabeledParagraph(paragraph: string): ReactElement {
  const splitAt = paragraph.indexOf(LABELED_PARAGRAPH_SPLIT);
  if (splitAt > 0 && splitAt < 96) {
    const label = paragraph.slice(0, splitAt);
    const body = paragraph.slice(splitAt + LABELED_PARAGRAPH_SPLIT.length);
    return (
      <p>
        <strong>{label}</strong>
        {`: ${body}`}
      </p>
    );
  }
  return <p>{paragraph}</p>;
}

/**
 * Renders a prose section with titled articles or plain paragraphs.
 *
 * @param props - Either article sections or a paragraph list.
 * @returns Article sections or paragraph stack for legal and story copy.
 */
export function ProseSection(
  props:
    | {
        sections: {
          id: string;
          title: string;
          eyebrow?: string;
          paragraphs: string[];
        }[];
      }
    | {
        paragraphs: string[];
      },
): ReactElement {
  return (
    <section
      className={"sections" in props ? "section prose-section" : "section"}
    >
      <Container
        {...("sections" in props ? { className: "prose-section__inner" } : {})}
      >
        {"sections" in props
          ? props.sections.map((section) => (
              <article
                key={section.id}
                className={proseArticleClass(section.id)}
                aria-labelledby={section.id}
              >
                {section.eyebrow !== undefined ? (
                  <span className="eyebrow">{section.eyebrow}</span>
                ) : null}
                <h2 id={section.id}>{section.title}</h2>
                {section.paragraphs.map((paragraph) => (
                  <Fragment key={paragraph.slice(0, 24)}>
                    {renderLabeledParagraph(paragraph)}
                  </Fragment>
                ))}
              </article>
            ))
          : props.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
      </Container>
    </section>
  );
}
