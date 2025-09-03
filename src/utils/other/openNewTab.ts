const openNewTab = (url: string) => {
  if(!url) return
  
  const windowRef = window.open()

  windowRef.location = url
}

export default openNewTab