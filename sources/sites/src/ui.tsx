import { createRoot, type Root } from "react-dom/client";
import { Home, type HomeProps } from "./Home";
import { ClubNavigation, type ClubSection } from "./ClubNavigation";
import { revisionSheets } from "./revision-data";

let root: Root | undefined;
let navigation: Root | undefined;

export function unmountScreen() {
  navigation?.unmount();
  navigation = undefined;
  root?.unmount();
  root = undefined;
}

export function mountHome(element: HTMLElement, props: HomeProps) {
  root = createRoot(element);
  root.render(<Home {...props} />);
}

export function mountClubNavigation(element: HTMLElement, active: ClubSection) {
  navigation = createRoot(element);
  navigation.render(<ClubNavigation active={active} />);
}

export function mountRevisionSheets(
  element: HTMLElement,
  onRead: (text: string) => void,
  canRead: boolean,
  icons: Record<string, () => string>,
) {
  root = createRoot(element);
  root.render(
    <div className="revision-grid">
      {revisionSheets.map(([id, title, points]) => (
        <article className="revision-sheet" key={id}>
          <h3><span aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[id]() }} />{title}</h3>
          <ul>{points.map(point => <li key={point}>{point}</li>)}</ul>
          <div className="row-start">
            {canRead && (
              <button type="button" className="btn" onClick={() => onRead([title, ...points].join(". "))}>
                Écouter<span className="sr-only"> la fiche {title}</span>
              </button>
            )}
            <button type="button" className="btn" data-act="lesson" data-id={id}>
              Revoir la leçon<span className="sr-only"> {title}</span>
            </button>
          </div>
        </article>
      ))}
    </div>,
  );
}
