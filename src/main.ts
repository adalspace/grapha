import { Graphy, GRAPHY_MAX_SCALE, GRAPHY_MIN_SCALE, GraphyRender } from "./graphy";

const canvas: HTMLCanvasElement = document.querySelector("#sheet")
const context = canvas.getContext("2d")
const body = document.querySelector("body")

// let width: number = body.clientWidth;
// let height: number = body.clientHeight;

const setupCanvasResolution = () => {
  const newW = body.clientWidth
  const newH = body.clientHeight
  canvas.width = newW
  canvas.height = newH
  canvas.style.width = `${newW}px`
  canvas.style.height = `${newH}px`
}

window.addEventListener("DOMContentLoaded", (e) => {
  window.addEventListener("resize", (e) => {
    setupCanvasResolution()
  })

  setupCanvasResolution()

  const graphy = new Graphy(new GraphyRender(canvas, context))

  document.addEventListener("wheel", (e) => {
    e.preventDefault()
    console.log(e.deltaX, e.deltaY, e.deltaZ)
    // Zooming
    if (Math.abs(Math.floor(e.deltaX)) < 0.001 && Math.abs(Math.floor(e.deltaZ)) < 0.001) {
      const newScale = Math.min(GRAPHY_MAX_SCALE, Math.max(graphy.getScale() - e.deltaY * 0.01, GRAPHY_MIN_SCALE))
      graphy.setScale(newScale)
    }
  }, { passive: false })

  let lastTime = 0;

  const update = (elapsed: number) => {
    const dt = (elapsed - lastTime) / 1000
    console.log(dt)
    lastTime = elapsed
    graphy.update()
    requestAnimationFrame(update)
  }
  requestAnimationFrame(update)
})
