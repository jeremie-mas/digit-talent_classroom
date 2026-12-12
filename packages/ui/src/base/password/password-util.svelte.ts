import { Context, watch } from 'runed';
import type { ReadableBoxedValues, WritableBoxedValues } from 'svelte-toolbelt';
import type { ZxcvbnResult } from '@zxcvbn-ts/core';

type StrengthChecker = (password: string) => ZxcvbnResult;

let strengthCheckerLoader: Promise<StrengthChecker> | null = null;

/**
 * The strength checker and its dictionaries weigh ~1.6 MB, and this module is re-exported by the
 * `@cio/ui` barrel: importing them statically put them in the bundle of every page. They now load
 * on demand, the first time a strength meter is shown.
 */
function loadStrengthChecker(): Promise<StrengthChecker> {
  strengthCheckerLoader ??= Promise.all([
    import('@zxcvbn-ts/core'),
    import('@zxcvbn-ts/language-common'),
    import('@zxcvbn-ts/language-en')
  ]).then(([zxcvbnCore, zxcvbnCommonPackage, zxcvbnEnPackage]) => {
    zxcvbnCore.zxcvbnOptions.setOptions({
      translations: zxcvbnEnPackage.translations,
      graphs: zxcvbnCommonPackage.adjacencyGraphs,
      dictionary: {
        ...zxcvbnCommonPackage.dictionary,
        ...zxcvbnEnPackage.dictionary
      }
    });

    return zxcvbnCore.zxcvbn;
  });

  return strengthCheckerLoader;
}

type PasswordRootStateProps = WritableBoxedValues<{
  hidden: boolean;
}> &
  ReadableBoxedValues<{
    minScore: number;
  }>;

type PasswordState = {
  value: string;
  copyMounted: boolean;
  toggleMounted: boolean;
  strengthMounted: boolean;
  tainted: boolean;
};

const defaultPasswordState: PasswordState = {
  value: '',
  copyMounted: false,
  toggleMounted: false,
  strengthMounted: false,
  tainted: false
};

class PasswordRootState {
  passwordState = $state(defaultPasswordState);

  strengthChecker = $state<StrengthChecker | null>(null);

  constructor(readonly opts: PasswordRootStateProps) {}

  // only re-run when the password changes; null until the checker has loaded
  strength = $derived.by(() => this.strengthChecker?.(this.passwordState.value) ?? null);

  async loadStrengthChecker() {
    if (this.strengthChecker) return;

    const strengthChecker = await loadStrengthChecker();
    this.strengthChecker = strengthChecker;
  }

  /** Below the minimum score; false while the strength is still unknown */
  get isTooWeak() {
    const score = this.strength?.score;

    return score !== undefined && score < this.opts.minScore.current;
  }
}

type PasswordInputStateProps = WritableBoxedValues<{
  value: string;
}> &
  ReadableBoxedValues<{
    ref: HTMLInputElement | null;
  }>;

class PasswordInputState {
  constructor(
    readonly root: PasswordRootState,
    readonly opts: PasswordInputStateProps
  ) {
    watch(
      () => this.opts.value.current,
      () => {
        if (this.root.passwordState.value !== this.opts.value.current) {
          this.root.passwordState.tainted = true;
          this.root.passwordState.value = this.opts.value.current;
        }
      }
    );

    $effect(() => {
      if (!this.root.passwordState.strengthMounted) return;

      // if the password is empty, we let the `required` attribute handle the validation
      if (this.root.passwordState.value !== '' && this.root.isTooWeak) {
        this.opts.ref.current?.setCustomValidity('Password is too weak');
      } else {
        this.opts.ref.current?.setCustomValidity('');
      }
    });
  }

  props = $derived.by(() => ({
    'aria-invalid': this.root.isTooWeak && this.root.passwordState.tainted && this.root.passwordState.strengthMounted
  }));
}

class PasswordToggleVisibilityState {
  constructor(readonly root: PasswordRootState) {
    this.root.passwordState.toggleMounted = true;

    // this way we go back to the correct padding when toggle is unmounted
    $effect(() => {
      return () => {
        this.root.passwordState.toggleMounted = false;
      };
    });
  }
}

class PasswordCopyState {
  constructor(readonly root: PasswordRootState) {
    this.root.passwordState.copyMounted = true;

    // this way we go back to the correct padding when copy is unmounted
    $effect(() => {
      return () => {
        this.root.passwordState.copyMounted = false;
      };
    });
  }
}

class PasswordStrengthState {
  constructor(readonly root: PasswordRootState) {
    this.root.passwordState.strengthMounted = true;
    void this.root.loadStrengthChecker();

    $effect(() => {
      return () => {
        this.root.passwordState.strengthMounted = false;
      };
    });
  }

  get strength() {
    return this.root.strength;
  }
}

const ctx = new Context<PasswordRootState>('password-root-state');

export function usePassword(props: PasswordRootStateProps) {
  return ctx.set(new PasswordRootState(props));
}

export function usePasswordInput(props: PasswordInputStateProps) {
  return new PasswordInputState(ctx.get(), props);
}

export function usePasswordToggleVisibility() {
  return new PasswordToggleVisibilityState(ctx.get());
}

export function usePasswordCopy() {
  return new PasswordCopyState(ctx.get());
}

export function usePasswordStrength() {
  return new PasswordStrengthState(ctx.get());
}
