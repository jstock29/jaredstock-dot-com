import "./Project.scss";
import React from "react";
import { Link } from "react-router-dom";
import GitHubIcon from "@mui/icons-material/GitHub";
import LaunchIcon from "@mui/icons-material/Launch";
import { useRevealOnScroll } from "../../hooks/useRevealOnScroll";

// One project card: screenshot in a fixed frame, then title, text and links.
export function Project(props) {
  const [projectRef, isVisible] = useRevealOnScroll();
  const itemClassName = `project-item ${isVisible ? "project-item-visible" : ""}`;

  return (
    <article ref={projectRef} className={itemClassName}>
      {props.image && (
        <Link to={props.to} className="project-image-link" tabIndex={-1} aria-hidden="true">
          <img src={props.image} className="project-image" alt="" loading="lazy" decoding="async" />
        </Link>
      )}
      <Link to={props.to} className="link-icon project-title-link">
        <h2 className="project-heading">{props.title}</h2>
      </Link>
      <p className="project-desc">{props.text}</p>
      <div className="project-links">
        {props.github && (
          <a
            href={props.github}
            target="_blank"
            rel="noreferrer"
            className="link-icon"
            aria-label={`${props.title} on GitHub`}
          >
            <GitHubIcon style={{ fontSize: 20 }} />
          </a>
        )}
        {props.link && (
          <a
            href={props.link}
            target="_blank"
            rel="noreferrer"
            className="link-icon"
            aria-label={`Visit ${props.title}`}
          >
            <LaunchIcon style={{ fontSize: 20 }} />
          </a>
        )}
        <Link to={props.to} className="project-read-more">
          read more →
        </Link>
      </div>
    </article>
  );
}
