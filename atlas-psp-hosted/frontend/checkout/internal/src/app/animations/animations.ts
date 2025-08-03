import {
  animate,
  AnimationTriggerMetadata,
  group,
  keyframes,
  query,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';

export const TOOLTIP_ANIMATION: AnimationTriggerMetadata = trigger('tooltipState', [
  state(
    'void',
    style({
      opacity: '0',
      transform: 'translateY(50px) translateX(100px) scale(0.9)',
    }),
  ),
  state(
    '*',
    style({
      opacity: '1',
      transform: 'translateY(0) translateX(0px) scale(1)',
    }),
  ),
  transition(':enter', animate('400ms cubic-bezier(.15, 1.45, .55, 1)')),
  transition(':leave', animate('200ms')),
]);

export const MODAL_ANIMATION: AnimationTriggerMetadata = trigger('modalState', [
  state(
    'hidden',
    style({
      opacity: '0',
      transform: 'translateY(50px) scale(0.9)',
    }),
  ),
  state(
    'default',
    style({
      opacity: '1',
      transform: 'translateY(0) scale(1)',
    }),
  ),
  transition('hidden => default', animate('400ms cubic-bezier(.15, 1.45, .55, 1)')),
  transition('default => void', animate('200ms')),
  transition(
    '* => shake',
    animate(
      '300ms',
      keyframes([
        style({ transform: 'translateX(0)', offset: 0 }),
        style({ transform: 'translateX(-6px) rotateY(-5deg)', offset: 0.12 }),
        style({ transform: 'translateX(5px) rotateY(4deg)', offset: 0.37 }),
        style({ transform: 'translateX(-3px) rotateY(-2deg)', offset: 0.62 }),
        style({ transform: 'translateX(2px) rotateY(1deg)', offset: 0.87 }),
        style({ transform: 'translateX(0)', offset: 1.0 }),
      ]),
    ),
  ),
]);

export const OVERLAY_ANIMATION: AnimationTriggerMetadata = trigger('overlayState', [
  state('hidden', style({ opacity: '0' })),
  state('shown', style({ opacity: '1' })),
  transition('* => shown', animate('400ms')),
  transition('shown => hidden', animate('200ms')),
]);

export const PAYMENT_SELECTION_ANIMATION: AnimationTriggerMetadata = trigger('routeOrderSelection', [
  state('*', style({ left: '0' })),
  state('100', style({ left: '-100%' })),
  transition('* <=> 100', animate('.4s ease-in-out')),
]);

export const ROUTE_CHANGE_ANIMATIONS: AnimationTriggerMetadata = trigger('routeOrderComponents', [
  transition(isRightToLeft, [
    group([
      query(
        ':enter',
        [style({ left: '100%', opacity: '1' }), animate('400ms ease-in-out', style({ left: '0', opacity: '1' }))],
        { optional: true },
      ),
      query(':leave', [style({ left: '0' }), animate('400ms ease-in-out', style({ left: '-100%', opacity: '1' }))], {
        optional: true,
      }),
    ]),
  ]),
  transition(isLeftToRight, [
    group([
      query(':enter', [style({ left: '-100%' }), animate('400ms ease-in-out', style({ left: '0', opacity: '1' }))], {
        optional: true,
      }),
      query(':leave', [style({ left: '0' }), animate('400ms ease-in-out', style({ left: '100%', opacity: '1' }))], {
        optional: true,
      }),
    ]),
  ]),
]);

export function isRightToLeft(fromState: string, toState: string): boolean {
  // eslint-disable-next-line
  if (isNaN(fromState as any) || isNaN(toState as any)) {
    return false;
  }
  return parseInt(toState, 10) > parseInt(fromState, 10);
}

export function isLeftToRight(fromState: string, toState: string): boolean {
  // eslint-disable-next-line
  if (isNaN(fromState as any) || isNaN(toState as any)) {
    return false;
  }
  return parseInt(toState, 10) < parseInt(fromState, 10);
}
