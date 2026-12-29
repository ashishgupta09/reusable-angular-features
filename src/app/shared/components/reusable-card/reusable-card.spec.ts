import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { DynamicCard } from '../../../utils/interfaces/card.interfaces';
import { ReusableCard } from './reusable-card';

describe('ReusableCard', () => {
  let component: ReusableCard;
  let fixture: ComponentFixture<ReusableCard>;

  const baseCard: DynamicCard = {
    id: 1,
    title: 'Angular Architecture Course',
    description: 'Build scalable standalone Angular applications.',
    image: 'https://example.com/course.png',
    category: 'Course',
    status: 'Active',
    price: 1499,
    rating: 4.8,
    author: 'Jane Doe',
    date: 'Dec 2026',
    tags: ['Angular', 'Signals'],
    actions: [
      { label: 'Enroll', type: 'primary', icon: '→' },
      { label: 'Archive', type: 'danger', disabled: true },
    ],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReusableCard],
    }).compileComponents();

    fixture = TestBed.createComponent(ReusableCard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('card', baseCard);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders card content, metadata, tags, and actions', () => {
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.card-title')?.textContent?.trim()).toBe(baseCard.title);
    expect(el.querySelector('.card-description')?.textContent?.trim()).toBe(baseCard.description);
    expect(el.querySelector('.category')?.textContent?.trim()).toBe('Course');
    expect(el.querySelector('.status')?.textContent?.trim()).toBe('Active');
    expect(el.querySelector('.status')?.classList.contains('active')).toBe(true);
    expect(el.querySelector('.author')?.textContent?.trim()).toBe('Jane Doe');
    expect(el.querySelector('.date')?.textContent?.trim()).toBe('Dec 2026');
    expect(el.querySelector('.rating')?.textContent?.trim()).toContain('4.8');
    expect(el.querySelector('.price')?.textContent?.trim()).toBe('₹1499');

    const tags = Array.from(el.querySelectorAll('.tag')).map((t) => t.textContent?.trim());
    expect(tags).toEqual(['Angular', 'Signals']);

    const buttons = el.querySelectorAll('.card-action-btn button');
    expect(buttons.length).toBe(2);
    expect((buttons[0] as HTMLButtonElement).disabled).toBe(false);
    expect((buttons[1] as HTMLButtonElement).disabled).toBe(true);
  });

  it('falls back to General category when category is omitted and hides optional fields', async () => {
    fixture.componentRef.setInput('card', {
      id: 2,
      title: 'Minimal Card',
    });
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.category')?.textContent?.trim()).toBe('General');
    expect(el.querySelector('.card-media')).toBeNull();
    expect(el.querySelector('.status')).toBeNull();
    expect(el.querySelector('.card-description')).toBeNull();
    expect(el.querySelector('.card-details')).toBeNull();
    expect(el.querySelector('.card-actions')).toBeNull();
  });

  it('applies status and variant classes properly', async () => {
    fixture.componentRef.setInput('card', {
      id: 3,
      title: 'Featured Card',
      status: 'Pending',
      variant: 'featured',
    });
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const cardEl = el.querySelector('.card');
    expect(cardEl?.classList.contains('variant-featured')).toBe(true);
    expect(el.querySelector('.status')?.classList.contains('pending')).toBe(true);

    fixture.componentRef.setInput('variant', 'horizontal');
    await fixture.whenStable();
    expect(cardEl?.classList.contains('variant-horizontal')).toBe(true);
    expect(cardEl?.classList.contains('variant-featured')).toBe(false);
  });

  it('emits cardClick on click and respects clickable=false', async () => {
    const clickSpy = vi.fn();
    component.cardClick.subscribe(clickSpy);

    const cardEl = fixture.nativeElement.querySelector('.card') as HTMLElement;
    cardEl.click();
    expect(clickSpy).toHaveBeenCalledWith(1);

    fixture.componentRef.setInput('clickable', false);
    await fixture.whenStable();
    cardEl.click();
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it('emits actionClick without bubbling to cardClick and ignores disabled actions', () => {
    const cardSpy = vi.fn();
    const actionSpy = vi.fn();
    component.cardClick.subscribe(cardSpy);
    component.actionClick.subscribe(actionSpy);

    const buttons = fixture.nativeElement.querySelectorAll('.card-action-btn button');
    (buttons[0] as HTMLButtonElement).click();

    expect(actionSpy).toHaveBeenCalledWith({ cardId: 1, action: 'Enroll' });
    expect(cardSpy).not.toHaveBeenCalled();

    (buttons[1] as HTMLButtonElement).click();
    expect(actionSpy).toHaveBeenCalledTimes(1);
  });

  it('supports custom currencySymbol', async () => {
    fixture.componentRef.setInput('currencySymbol', '$');
    await fixture.whenStable();

    const priceEl = fixture.nativeElement.querySelector('.price') as HTMLElement;
    expect(priceEl.textContent?.trim()).toBe('$1499');
  });
});
