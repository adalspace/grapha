import { Color, encodeColor, GRAY, GREY, SMOOTH_WHITE } from "./color";
import { Vector2 } from "./vector";

export const FLOWCHART_BLOCK_FILL_COLOR = GRAY

type DrawTextOptions = Partial<{
  color: Color,
  fontSize: number,
  fontFamily: string,
  textAlign: "left" | "center" | "right" | "start" | "end"
}>

type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
}

type DrawRectOptions = Partial<{
  fillColor: Color,
  borderColor: Color,
  borderRadius: number,
}>

type BlockGate = {
  scope: "block" | "list"
  label?: string
}

type Block = {
  text: string
  entries: Array<BlockGate>
  exits: Array<BlockGate>
}

export class FlowChartRender {
  private width: number;
  private height: number;
  private scale: number = 1.0;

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

  getScale(): number {
    return this.scale;
  }

  setScale(scale: number): number {
    return this.scale = scale;
  }

  drawLine(from: Vector2, to: Vector2, color: Color = { r: 225, g: 225, b: 225 }, thickness: number = 1): void {
    this.context.strokeStyle = `rgb(${color.r}, ${color.g}, ${color.b})`
    this.context.lineWidth = thickness
    this.context.beginPath()
    this.context.lineTo(from.x, from.y)
    this.context.lineTo(to.x, to.y)
    this.context.stroke()
  }

  drawPoint(position: Vector2, color: Color = { r: 235, g: 64, b: 52 }, radius: number = 5): void {
    this.context.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`
    this.context.beginPath()
    this.context.arc(position.x, position.y, radius, 0, Math.PI * 2)
    this.context.fill()
  }

  drawText(text: string, position: Vector2, options: DrawTextOptions): void {
    const { color = SMOOTH_WHITE, fontSize = 12, fontFamily = "Roboto Mono", textAlign = "center" } = options
    this.context.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`
    this.context.font = `${fontSize}px ${fontFamily}`
    this.context.textAlign = textAlign
    this.context.fillText(text, position.x, position.y)
  }

  drawRect(rect: Rect, options?: DrawRectOptions) {
    const opts = options ?? {
      fillColor: FLOWCHART_BLOCK_FILL_COLOR,
      borderRadius: 10,
    };
    const fillColor = opts.fillColor ?? FLOWCHART_BLOCK_FILL_COLOR;
    const borderColor = opts.borderColor ?? undefined;
    const borderRadius = opts.borderRadius ?? 0
    this.context.fillStyle = encodeColor(fillColor)
    this.context.beginPath()
    this.context.roundRect(rect.x, rect.y, rect.width, rect.height, borderRadius)
    this.context.fill()
    if (borderColor) {
      this.context.strokeStyle = encodeColor(borderColor)
      this.context.stroke()
    }
  }

  drawRhombus(rect: Rect, options?: DrawRectOptions) {
    const opts = options ?? {
      fillColor: FLOWCHART_BLOCK_FILL_COLOR,
      borderRadius: 10,
    };
    const fillColor = opts.fillColor ?? FLOWCHART_BLOCK_FILL_COLOR;
    const borderColor = opts.borderColor ?? undefined;
    const borderRadius = opts.borderRadius ?? 0
    this.context.fillStyle = encodeColor(fillColor)
    this.context.beginPath()

    const top: Vector2 = { x: rect.x, y: rect.y - rect.height/2 }
    const bottom: Vector2 = { x: rect.x, y: rect.y + rect.height/2 }
    const left: Vector2 = { x: rect.x - rect.width / 2, y: rect.y }
    const right: Vector2 = { x: rect.x + rect.width / 2, y: rect.y }

    this.context.moveTo(top.x, top.y)
    this.context.arcTo(right.x, right.y, bottom.x, bottom.y, borderRadius)
    this.context.arcTo(left.x, left.y, top.x, top.y, borderRadius)

    this.context.closePath()
    this.context.fill()
    if (borderColor) {
      this.context.strokeStyle = encodeColor(borderColor)
      this.context.stroke()
    }
  }

  // drawText(text: string, position: Vector2, options: DrawTextOptions): void {
  //   const { color = SMOOTH_WHITE, fontSize = 12, fontFamily = "Roboto Mono", textAlign = "center" } = options
  //   this.context.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`
  //   this.context.font = `${fontSize}px ${fontFamily}`
  //   this.context.textAlign = textAlign
  //   this.context.fillText(text, position.x, position.y)
  // }
}

export interface BlockNode {
  block: Block;
  position: Vector2;
  options?: DrawRectOptions | undefined;
}

export class FlowChart {
  private blocks: BlockNode[] = []

  constructor(private readonly render: FlowChartRender) {
  }

  getScale(): number {
    return this.render.getScale()
  }

  setScale(scale: number): void {
    this.render.setScale(scale)
  }

  addBlock(block: Block, position: Vector2, options?: DrawRectOptions | undefined): void {
    // this.render.drawRect({ x: position.x, y: position.y, width: 250, height: 200 }, options)
    this.blocks.push({ block, position, options })
  }

  update() {
    this.render.clear()
    this.blocks.forEach((b) => {
      const { position, block, options } = b
      this.render.drawRhombus({ x: position.x, y: position.y, width: 250, height: 200 }, options)
      this.render.drawText(block.text, position, { color: SMOOTH_WHITE, fontFamily: 'Arial', fontSize: 18, textAlign: 'center' })
    })
  }
}
