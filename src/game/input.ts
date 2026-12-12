/** Shared mutable input state. Written by keyboard, mouse and touch UI; read by the player controller. */

export const input = {
  forward: 0,
  right: 0,
  sprint: false,
  jump: false,
  lookX: 0,
  lookY: 0,
  interact: false,
  pointerLocked: false,
  mobileLookActive: false,
  touchInteract: false,
  touchPurple: false,
  enabled: true,
};

export function resetInput() {
  input.forward = 0;
  input.right = 0;
  input.sprint = false;
  input.jump = false;
  input.lookX = 0;
  input.lookY = 0;
  input.interact = false;
}
