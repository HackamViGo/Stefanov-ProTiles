/**
 * @file one section: project covers beside the reviews (C14-1, C14-8).
 */

import type { ReactElement } from "react";
import type { HomePageViewModel } from "@/contracts/home/homePage";
import { Container } from "../../atoms/Container";
import { Panel } from "../../atoms/Panel";
import { ProjectCovers } from "../../molecules/home/ProjectCovers";
import { ReviewStack } from "../../molecules/home/ReviewStack";
import { SectionHeading } from "../../molecules/SectionHeading";

/**
 * Renders the projects-and-reviews section of the home page.
 *
 * @param props - Projects and reviews from the view model.
 * @returns Covers first; the reviews box only when there are reviews.
 */
export function ProjectsReviews(props: {
  projects: HomePageViewModel["projects"];
  reviews: HomePageViewModel["reviews"];
}): ReactElement {
  const hasReviews = props.reviews.items.length > 0;
  return (
    <section className="section" aria-labelledby="projects-heading">
      <Container>
        <SectionHeading
          eyebrow={props.projects.label}
          title={props.projects.title}
          titleId="projects-heading"
        />
        <div
          className={
            hasReviews
              ? "projects-reviews"
              : "projects-reviews projects-reviews--solo"
          }
        >
          {props.projects.items.length === 0 ? (
            <Panel>{props.projects.empty}</Panel>
          ) : (
            <ProjectCovers
              items={props.projects.items}
              previousLabel={props.projects.previousLabel}
              nextLabel={props.projects.nextLabel}
            />
          )}
          {hasReviews ? (
            <ReviewStack
              label={props.reviews.label}
              items={props.reviews.items}
            />
          ) : null}
        </div>
      </Container>
    </section>
  );
}
