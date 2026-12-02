export function ErrorState({
  title = 'Unable to load this page',
  message = 'Please try again.',
}: {
  title?: string
  message?: string
}) {
  return (
    <section className='state-card' role='alert'>
      <h1>{title}</h1>
      <p>{message}</p>
    </section>
  )
}
