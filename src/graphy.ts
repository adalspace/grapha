export const GRAPHY_STEP_WIDTH = 40
export const GRAPHY_MIN_SCALE = 0.3
export const GRAPHY_MAX_SCALE = 5.0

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

export class GraphyRender {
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
    this.context.clearRect(0, 0, this.getWidth(), this.getHeight())
  }

  getWidth(): number {
    return this.width;
  }

  getHeight(): number {
    return this.height;
  }

  getScale(): number {
    return this.scale;
  }

  setScale(scale: number): number {
    return this.scale = scale;
  }

  getLocalTop(): Vector2 {
    return this.local({x: this.getWidth()/2, y: 0})
  }

  getLocalBottom(): Vector2 {
    return this.local({x: this.getWidth()/2, y: this.getHeight()})
  }

  getLocalLeft(): Vector2 {
    return this.local({x: 0, y: this.getHeight()/2})
  }

  getLocalRight(): Vector2 {
    return this.local({x: this.getWidth(), y: this.getHeight()/2})
  }

  global(local: Vector2): Vector2 {
    return { x: local.x + (this.getWidth()/2), y: local.y + (this.getHeight()/2) }
  }

  protected local(global: Vector2): Vector2 {
    return { x: global.x - (this.getWidth()/2), y: global.y - (this.getHeight()/2) }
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
}

export class Graphy {
  constructor(private readonly render: GraphyRender) {
  }

  private background(options: SectoringOptions): void {
    const SECTOR_LINE_COLOR: Color = { r: 40, g: 40, b: 40 }

    const xW = GRAPHY_STEP_WIDTH*options.x.step*this.render.getScale()
    const yW = GRAPHY_STEP_WIDTH*options.y.step*this.render.getScale()
    const xMin = Math.ceil(this.render.getWidth() / xW)
    const yMin = Math.ceil(this.render.getHeight() / yW)

    this.render.drawPoint({x: 0, y: 0})

    this.render.drawPoint(this.render.getLocalLeft())
    this.render.drawPoint(this.render.getLocalRight())

    this.render.drawPoint(this.render.getLocalTop())
    this.render.drawPoint(this.render.getLocalBottom())

    const xCount = xMin / 2 * xW
    for (let x = 0; x < xCount; x += xW) {
      this.render.drawLine(
        { x, y: this.render.getLocalTop().y },
        { x, y: this.render.getLocalBottom().y },
        SECTOR_LINE_COLOR
      )

      this.render.drawLine(
        { x: -x, y: this.render.getLocalTop().y },
        { x: -x, y: this.render.getLocalBottom().y },
        SECTOR_LINE_COLOR
      )
    }

    const yCount = yMin / 2 * yW
    for (let y = 0; y < yCount; y += yW) {
      this.render.drawLine(
        { x: this.render.getLocalLeft().x, y },
        { x: this.render.getLocalRight().x, y },
        SECTOR_LINE_COLOR
      )

      this.render.drawLine(
        { x: this.render.getLocalLeft().x, y: -y },
        { x: this.render.getLocalRight().x, y: -y },
        SECTOR_LINE_COLOR
      )
    }

    // const yCount = yMin / 2 * yW
    // for (let y = -yCount; y < yCount; y += yW) {
    //   this.render.drawLine(
    //     { x: this.render.getLocalLeft(), y },
    //     { x: this.render.getLocalRight(), y },
    //     SECTOR_LINE_COLOR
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

  update(): void {
    this.render.clear()
    this.background({ x: { step: 1 }, y: { step: 1 } })
    this.axes()
  }
}
