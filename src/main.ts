import { GREY, hexToRgb, SMOOTH_WHITE, WHITE } from "./color";
import { Graphy, GRAPHY_MAX_SCALE, GRAPHY_MIN_SCALE, GRAPHY_MOUSE_SENSIVITY, GraphyRender } from "./graphy";
import { FlowChart, FLOWCHART_BLOCK_FILL_COLOR, FlowChartRender } from "./flowchart"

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

  // const graphy = new Graphy(new GraphyRender(canvas, context))
  const flowchart = new FlowChart(new FlowChartRender(canvas, context))

  document.addEventListener("wheel", (e) => {
    e.preventDefault()
    // Zooming
    if (Math.abs(Math.floor(e.deltaX)) < 0.001 && Math.abs(Math.floor(e.deltaZ)) < 0.001) {
      // const newScale = Math.min(GRAPHY_MAX_SCALE, Math.max(graphy.getScale() - e.deltaY * GRAPHY_MOUSE_SENSIVITY, GRAPHY_MIN_SCALE))
      // graphy.setScale(newScale)
      const newScale = Math.min(GRAPHY_MAX_SCALE, Math.max(flowchart.getScale() - e.deltaY * GRAPHY_MOUSE_SENSIVITY, GRAPHY_MIN_SCALE))
      flowchart.setScale(newScale)
    }
  }, { passive: false })

  let lastTime = 0;
  let wider = 1

  flowchart.addBlock({ text: "START", entries: [], exits: [] }, { x: 200, y: 200 }, { fillColor: FLOWCHART_BLOCK_FILL_COLOR, borderRadius: 10 })
  flowchart.addBlock({ text: "END", entries: [], exits: [] }, { x: 500, y: 250 }, { fillColor: FLOWCHART_BLOCK_FILL_COLOR, borderRadius: 10 })

  const update = (elapsed: number) => {
    const dt = (elapsed - lastTime) / 1000
    wider += 1 * dt
    lastTime = elapsed
    // graphy.update()
    flowchart.update()
    // graphy.applyFunction((x) => x*x*(1/wider), hexToRgb("#FF1132"))
    // graphy.applyFunction((x) => 1/(x*x), hexToRgb("#2211FF"))
    // graphy.applyFunction((x) => Math.pow(x, 15)-(3*x*x)+Math.sqrt(0.5234)+Math.pow(3, Math.E), hexToRgb("#9534eb"))
    requestAnimationFrame(update)
  }
  requestAnimationFrame(update)
})
