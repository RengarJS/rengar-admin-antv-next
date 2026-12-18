export {}

type UiServices = ReturnType<typeof import('antdv-next').App.useApp>

declare global {
  interface Window {
    $loadingBar?: { start: () => void; finish: () => void; error: () => void }
    $modal: UiServices['modal']
    $message: UiServices['message']
    $notification: UiServices['notification']
  }
}
