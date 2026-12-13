export const GRAPHY_STEP_WIDTH = 40
export const GRAPHY_MIN_SCALE = 0.3
export const GRAPHY_MAX_SCALE = 5.0
export const GRAPHY_MOUSE_SENSIVITY = 0.005

export const WHITE: Color = { r: 255, g: 255, b: 255 }
export const BLACK: Color = { r: 0, g: 0, b: 0 }
export const GRAY: Color = { r: 40, g: 40, b: 40 }
export const GREY: Color = { r: 90, g: 90, b: 90 }
export const SMOOTH_WHITE: Color = { r: 220, g: 220, b: 220 }

export function hexToRgb(hex: string): Color {
  // Remove leading '#' if present
  let cleanHex = hex.replace(/^#/, '');

  // Expand 3-digit shorthand (e.g., "03F" -> "0033FF")
  if (cleanHex.length === 3) {
    cleanHex = cleanHex
      .split('')
      .map((char) => char + char)
      .join('');
  }

  // Parse each pair of hex characters into base-10 integers
  const r = parseInt(cleanHex.slice(0, 2), 16);
  const g = parseInt(cleanHex.slice(2, 4), 16);
  const b = parseInt(cleanHex.slice(4, 6), 16);

  return { r, g, b }; // Or return `rgb(${r}, ${g}, ${b})`
}

type Vector2 = {
  x: number,
  y: number,
};

type Vector3 = Vector2 & {
  z: number
};

type Color = {
  r: number;
  g: number;
  b: number;
}

interface AxisSectoring {
  step: number,
}

type SectoringOptions = {
  x: AxisSectoring,
  y: AxisSectoring,
}

type DrawTextOptions = Partial<{
  color: Color,
  fontSize: number,
  fontFamily: string,
  textAlign: "left" | "center" | "right" | "start" | "end"
}>

export class GraphyRender {
  private width: number;
  private height: number;
  private scale: number = 1.0;
  private sectoring: SectoringOptions = { x: { step: 1 }, y: { step: 1 } }

  constructor(private readonly canvas: HTMLCanvasElement, private readonly context: CanvasRenderingContext2D) {
    this.width = canvas.width
    this.height = canvas.height

    context.fillStyle = "#fefefe"

    window.addEventListener("resize", (e) => {
      this.width = canvas.width
      this.height = canvas.height
    })
  }

  clear(): void {
    this.context.clearRect(0, 0, this.getPixelWidth(), this.getPixelHeight())
  }

  getPixelWidth(): number {
    return this.width;
  }

  getPixelHeight(): number {
    return this.height;
  }

  getWidth(): number {
    return this.width/this.getSectorDimensions().x;
  }

  getHeight(): number {
    return this.height/this.getSectorDimensions().y;
  }

  getScale(): number {
    return this.scale;
  }

  setScale(scale: number): number {
    return this.scale = scale;
  }

  getLocalTop(): Vector2 {
    return this.local({x: this.getPixelWidth()/2, y: 0})
  }

  getLocalBottom(): Vector2 {
    return this.local({x: this.getPixelWidth()/2, y: this.getPixelHeight()})
  }

  getLocalLeft(): Vector2 {
    return this.local({x: 0, y: this.getPixelHeight()/2})
  }

  getLocalRight(): Vector2 {
    return this.local({x: this.getPixelWidth(), y: this.getPixelHeight()/2})
  }

  global(local: Vector2): Vector2 {
    const sectorD = this.getSectorDimensions()
    return { x: local.x * sectorD.x + (this.getPixelWidth()/2), y: -local.y * sectorD.y + (this.getPixelHeight()/2) }
  }

  protected local(global: Vector2): Vector2 {
    const sectorD = this.getSectorDimensions()
    return { x: (global.x - (this.getPixelWidth()/2)) / sectorD.x, y: (global.y - (this.getPixelHeight()/2)) / sectorD.y }
  }

  protected getSectorDimensions(): Vector2 {
    const sectorWidth = GRAPHY_STEP_WIDTH*this.sectoring.x.step*this.getScale()
    const sectorHeight = GRAPHY_STEP_WIDTH*this.sectoring.y.step*this.getScale()
    return { x: sectorWidth, y: sectorHeight }
  }

  fromPixels(v: Vector2): Vector2 {
    const s = this.getSectorDimensions()
    return { x: v.x/s.x, y: v.y/s.y }
  }

  drawLine(from: Vector2, to: Vector2, color: Color = { r: 225, g: 225, b: 225 }, thickness: number = 1): void {
    const globalFrom = this.global(from)
    const globalTo = this.global(to)
    this.context.strokeStyle = `rgb(${color.r}, ${color.g}, ${color.b})`
    this.context.lineWidth = thickness
    this.context.beginPath()
    this.context.lineTo(globalFrom.x, globalFrom.y)
    this.context.lineTo(globalTo.x, globalTo.y)
    this.context.stroke()
  }

  drawPoint(position: Vector2, color: Color = { r: 235, g: 64, b: 52 }, radius: number = 5): void {
    const globalPosition = this.global(position)
    this.context.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`
    this.context.beginPath()
    this.context.arc(globalPosition.x, globalPosition.y, radius, 0, Math.PI * 2)
    this.context.fill()
  }

  drawText(text: string, position: Vector2, options: DrawTextOptions): void {
    const globalPosition = this.global(position)
    const { color = SMOOTH_WHITE, fontSize = 12, fontFamily = "Roboto Mono", textAlign = "center" } = options
    this.context.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`
    this.context.font = `${fontSize}px ${fontFamily}`
    this.context.textAlign = textAlign
    this.context.fillText(text, globalPosition.x, globalPosition.y)
  }
}

export class Graphy {
  constructor(private readonly render: GraphyRender) {
  }

  private background(options: SectoringOptions): void {
    this.render.drawPoint({x: 0, y: 0})

    this.render.drawPoint(this.render.getLocalLeft())
    this.render.drawPoint(this.render.getLocalRight())

    this.render.drawPoint(this.render.getLocalTop())
    this.render.drawPoint(this.render.getLocalBottom())

    const xCount = this.render.getWidth() / 2
    for (let x = 0; x < xCount; x++) {
      this.render.drawLine(
        { x, y: this.render.getLocalTop().y },
        { x, y: this.render.getLocalBottom().y },
        GRAY
      )

      this.render.drawLine(
        { x: -x, y: this.render.getLocalTop().y },
        { x: -x, y: this.render.getLocalBottom().y },
        GRAY
      )

      if (x !== 0) {
        this.render.drawText(x.toString(), { x, y: this.render.fromPixels({x: 0, y: -15}).y }, { fontSize: 14, color: GREY, fontFamily: "Arial" })
        this.render.drawText((-x).toString(), { x: -x, y: this.render.fromPixels({x: 0, y: -15}).y }, { fontSize: 14, color: GREY, fontFamily: "Arial" })
      }
    }

    const yCount = this.render.getHeight() / 2
    for (let y = 0; y < yCount; y++) {
      this.render.drawLine(
        { x: this.render.getLocalLeft().x, y },
        { x: this.render.getLocalRight().x, y },
        GRAY
      )

      this.render.drawLine(
        { x: this.render.getLocalLeft().x, y: -y },
        { x: this.render.getLocalRight().x, y: -y },
        GRAY
      )

      if (y !== 0) {
        this.render.drawText(y.toString(), { x: this.render.fromPixels({x: 0, y: -15}).y, y: y - this.render.fromPixels({x: 0, y: 5}).y }, { fontSize: 14, color: GREY, fontFamily: "Arial" })
        this.render.drawText((-y).toString(), { x: this.render.fromPixels({x: 0, y: -15}).y, y: -y - this.render.fromPixels({x: 0, y: 5}).y }, { fontSize: 14, color: GREY, fontFamily: "Arial" })
      }
    }

    // const yCount = yMin / 2 * yW
    // for (let y = -yCount; y < yCount; y += yW) {
    //   this.render.drawLine(
    //     { x: this.render.getLocalLeft(), y },
    //     { x: this.render.getLocalRight(), y },
    //     GRAY
    //   )
    // }
  }

  private axes(): void {
    this.render.drawLine(this.render.getLocalLeft(), this.render.getLocalRight())
    this.render.drawLine(this.render.getLocalTop(), this.render.getLocalBottom())
  }

  getScale(): number {
    return this.render.getScale()
  }

  setScale(scale: number): void {
    this.render.setScale(scale)
  }

  applyFunction(f: (x: number) => number, color: Color = { r: 235, g: 64, b: 52 }): void {
    const start = -(this.render.getWidth()/2)
    const end = -start
    const step = 0.01
    for (let x = start; x < end; x += step) {
      const pos = { x, y: f(x) }
      this.render.drawPoint(pos, color, 1)
      if (x > start) {
        this.render.drawLine({ x: x - step, y: f(x - step) }, pos, color, 2)
      }
    }
  }

  update(): void {
    this.render.clear()
    this.background({ x: { step: 1 }, y: { step: 1 } })
    this.axes()
  }
}
