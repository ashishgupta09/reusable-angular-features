import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReusableButton } from '../../shared/components/reusable-button/reusable-button';

@Component({
  imports: [RouterLink, ReusableButton],
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="not-found-page">
      <section class="not-found-card" aria-labelledby="not-found-title">
        <span class="status-code">404</span>
        <h1 id="not-found-title">Page not found</h1>
        <p>The requested workspace route does not exist or has been moved.</p>
        <a routerLink="/" class="home-link">
          <app-reusable-button label="Return to Workspace" variant="primary" />
        </a>
      </section>
    </main>
  `,
  styles: `
    .not-found-page {
      min-height: 70vh;
      display: grid;
      place-items: center;
      padding: 2rem 1rem;
    }

    .not-found-card {
      max-width: 440px;
      text-align: center;
      padding: 2.25rem 2rem;
      border-radius: var(--app-radius-xl);
      background: var(--app-surface);
      border: 1px solid var(--app-border);
      box-shadow: var(--app-shadow-md);
    }

    .status-code {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 999px;
      background: var(--app-accent-soft);
      color: var(--app-accent-text);
      font-weight: 700;
      font-size: 0.85rem;
    }

    h1 {
      margin: 0.85rem 0 0.45rem;
      font-size: 1.5rem;
    }

    p {
      margin: 0 0 1.4rem;
      color: var(--app-muted);
    }

    .home-link {
      text-decoration: none;
    }
  `,
})
export class NotFound {}
