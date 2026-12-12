<script>
  import * as Dialog from '@cio/ui/base/dialog';
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { currentOrgPath } from '$lib/utils/store/org';
  import { profile } from '$lib/utils/store/user';
  import { t } from '$lib/utils/functions/translations';
  import { digitTalent } from '$lib/utils/services/api';

  // Derived from the live URL so the modal closes once `welcomePopup` is dropped from it
  let open = $derived(page.url.searchParams.get('welcomePopup') === 'true' && !!$profile.isEmailVerified);

  let isLoading = $state(false);

  const closeModal = async () => {
    if (isLoading) return;

    try {
      isLoading = true;
      await digitTalent.onboarding.complete.$post({});

      // Stay on the org home: it is already the "create your first course" screen
      goto($currentOrgPath, { replaceState: true });
    } catch (error) {
      console.error(error);
    }
  };
</script>

<Dialog.Root
  {open}
  onOpenChange={(isOpen) => {
    if (!isOpen && !isLoading) closeModal();
  }}
>
  <Dialog.Content class="w-[700px]! max-w-none!">
    <Dialog.Header>
      <Dialog.Title>{$t('welcome_modal.title')}</Dialog.Title>
    </Dialog.Header>
    <p class="text-md text-black dark:text-white">
      {$t('welcome_modal.we_at')}
      <a href="https://www.digit-talent.com/" class="ui:text-primary no-underline hover:no-underline">Digit Talent</a>
      {$t('welcome_modal.small_team')}
      <span class="ui:text-primary">{$t('welcome_modal.thank_you')};</span>
      {$t('welcome_modal.deeply_appreciate')}
    </p>
    <img src="/images/welcome-img.svg" alt="A welcome banner" class="my-6 w-full" />
  </Dialog.Content>
</Dialog.Root>
