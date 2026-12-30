// type designations from Build-398, refreshed against the official GeoFS v4 simulator
// (https://www.geo-fs.com/geofs.php?v=4 / js/geofs.js): AI ATC + ATC audio, radio/nav/
// flight-plan extensions, weather thermals & sun occlusion, trees SSE quality, GT globe.
import * as Cesium from 'cesium';

declare global {

  /**
   * WebXR session handle (GeoFS VR mode). The DOM lib bundled with this
   * TypeScript version no longer ships WebXR types, so the session surface
   * GeoFS relies on is declared here against the real WebXR spec.
   */
  interface XRSession extends EventTarget {
    readonly renderState: XRRenderState;
    readonly visibilityState: XRSessionVisibilityState;
    readonly environmentBlendMode: XRBlendMode;
    readonly isactive: boolean;
    readonly interactionMode: XRInteractionMode;
    end(): Promise<void>;
    requestAnimationFrame(callback: XRFrameRequestCallback): number;
    requestReferenceSpace(options?: XRReferenceSpaceOptions): Promise<XRReferenceSpace>;
    updateRenderState(options?: XRRenderStateInit): void;
  }

  interface XRRenderState {
    baseLayer?: XRWebGLLayer | null;
    depthNear?: number;
    depthFar?: number;
    inlineVerticalFieldOfView?: Angle;
  }

  type XRSessionVisibilityState = "visible" | "visible-blurred" | "hidden";
  type XRBlendMode = "opaque" | "alpha-blend";
  type XRInteractionMode = "world-space" | "screen-space";
  type Angle = number;

  type XRFrameRequestCallback = (time: number, xrFrame: XRFrame) => void;

  interface XRReferenceSpaceOptions {
    spaceType?: "viewer" | "local" | "local-floor" | "bounded-floor" | "unbounded";
  }

  interface XRReferenceSpace extends EventTarget {
    getOffsetReferenceSpace(options: XRReferenceSpaceOptions): XRReferenceSpace;
  }

  interface XRRenderStateInit {
    baseLayer?: XRWebGLLayer;
    depthNear?: number;
    depthFar?: number;
    inlineVerticalFieldOfView?: Angle;
  }

  interface XRFrame {
    readonly session: XRSession;
    getViewerPose(referenceSpace: XRReferenceSpace): XRViewerPose | null;
  }

  interface XRViewerPose {
    readonly views: unknown[];
  }

  interface XRWebGLLayer {
    readonly context: WebGLRenderingContext | WebGL2RenderingContext;
  }

const GRAVITY: number;
const DEGREES_TO_RAD: number;
const RAD_TO_DEGREES: number;
const KMH_TO_MS: number;
const METERS_TO_FEET: number;
const METERS_TO_NM: number;
const FEET_TO_METERS: number;
const LONGITUDE_TO_HOURS: number;
const EPSILON: number;
const ONE_MINUS_EPSILON: number;
const MERIDIONAL_RADIUS: number;
const EARTH_CIRCUMFERENCE: number;
const METERS_TO_LOCAL_LAT: number;
const STANDARD_GLIDE_ANGLE: number;
const GLIDE_SLOPE: number;
const invE: number;
const PI: number;
const HALF_PI: number;
const TWO_PI: number;
const ONE_OVER_TWO_PI: number;
const ONE_OVER_PI: number;
const MS_TO_FEETMINUTE: number;
const MS_TO_KNOTS: number;
const KNOTS_TO_MS: number;
const KMH_TO_KNOTS: number;
const KELVIN_OFFSET: number;
const TEMPERATURE_LAPSE_RATE: number;
const AIR_DENSITY_SL: number;
const AIR_PRESSURE_SL: number;
const AIR_TEMP_SL: number;
const DRAG_CONSTANT: number;
const MIN_DRAG_COEF: number;
const PLANFORM_EFFICIENCY_FACTOR: number;
const TOTAL_DRAG_CONSTANT: number;
const SPEED_OF_SOUND: number;
const IDEAL_GAS_CONSTANT: number;
const MOLAR_MASS_DRY_AIR: number;
const GAS_CONSTANT: number;
const GM_RL: number;
const DEFAULT_AIRFOIL_ASPECT_RATIO: number;
const WATER_DENSITY: number;
const FOV: number;
const VIEWPORT_REFERENCE_WIDTH: number;
const VIEWPORT_REFERENCE_HEIGHT: number;
const SMOOTHING_FACTOR: number;

const AXIS_TO_INDEX: { X: number; Y: number; Z: number };
const AXIS_TO_VECTOR: { X: number[]; Y: number[]; Z: number[] };
const ZUPAxis: { X: string; Y: string; Z: string };
const YUPAxis: { X: string; Y: string; Z: string };
const SIX_STEP_WARNING: string[];

let SHADOWS_NONE: number;
let SHADOWS_ALL: number;
let SHADOWS_CAST: number;
let SHADOWS_RECEIVE: number;
let SMOOTH_BUFFER: Record<string, unknown>;
let geofsShaders: Record<string, string>;

type Vec2 = { x: number; y: number };

interface Math {
    sign(e: number): number;
    maxAbsValue(e: number, t: number): number;
    arrayToPrecision(e: number[], t: number): number[];
    parity(e: number): boolean;
}

namespace V2 {
    function add(e: number[], t: number[]): number[];
    function sub(e: number[], t: number[]): number[];
    function length(e: number[]): number;
    function fastLengthApprox(e: number[]): number;
    function scale(e: number[], t: number): number[];
    function parseInt(e: number[]): number[];
    function round(e: number[]): number[];
    function div(e: number[], t: number[]): number[];
}

namespace V3 {
    function isValid(e: number[]): boolean;
    function dup(e: number[]): number[];
    function toString(e: number[]): string;
    function nearlyEqual(e: number[], t: number[], a?: number): boolean;
    function abs(e: number[]): number[];
    function cross(e: number[], t: number[]): number[];
    function dot(e: number[], t: number[]): number;
    function add(e: number[], t: number[]): number[];
    function addAngles(e: number[], t: number[]): number[];
    function sub(e: number[], t: number[]): number[];
    function mult(e: number[], t: number[]): number[];
    function scale(e: number[], t: number): number[];
    function length(e: number[]): number;
    function normalize(e: number[]): number[];
    function bisect(e: number[], t: number[]): number[];
    function rotate(e: number[], t: number[], a: number): number[];
    function toRadians(e: number[]): number[];
    function toDegrees(e: number[]): number[];
    function clamp(e: number[], t: number, a: number): number[];
    function span(e: number[], t: number, a: number): number[];
    function exponentialSmoothing(e: string, t: number[], a: number, o: number[], n?: number): number[];
    function sqrt(e: number[]): number[];
}

namespace M33 {
    let ZupToYup: number[][];
    function toString(e: number[][]): string;
    function toM4(e: number[][]): number[];
    function toArray(e: number[][]): number[];
    function toRowMajorArray(e: number[][]): number[];
    function fromColumnMajorArray(e: number[]): number[][];
    function fromRowMajorArray(e: number[]): number[][];
    function identity(): number[][];
    function dup(e: number[][]): number[][];
    function nearlyEqual(e: number[][], t: number[][]): boolean;
    function transpose(e: number[][]): number[][];
    function add(e: number[][], t: number[][]): number[][];
    function multiplyV(e: number[][], t: number[]): number[];
    function multiply(e: number[][], t: number[][]): number[][];
    function scaled(e: number[][], t: number[]): number[][];
    function transform(e: number[][], t: number[]): number[];
    function rotationXYZ(e: number[][], t: number[]): number[][];
    function rotationX(e: number[][], t: number): number[][];
    function rotationY(e: number[][], t: number): number[][];
    function rotationZ(e: number[][], t: number): number[][];
    function rotationParentFrameX(e: number[][], t: number): number[][];
    function rotationParentFrameY(e: number[][], t: number): number[][];
    function rotationParentFrameZ(e: number[][], t: number): number[][];
    function rotate(e: number[][], t: number[], a: number): number[][];
    function transformByTranspose(e: number[][], t: number[]): number[];
    function makeOrthonormalFrame(e: number[], t: number[]): number[][];
    function setFromEuler(e: number[]): number[][];
    function getOrientation(e: number[][]): number[];
    function toEuler(e: number[][]): number[];
    function toMatrix(e: number[][]): number[][];
    function toYup(e: number[][]): number[][];
}

namespace M3 {
    function identity(): number[];
    function sub(e: number[], t: number[]): number[];
    function add(e: number[], t: number[]): number[];
    function dup(e: number[]): number[];
    function scale(e: number[], t: number): number[];
    function toM33(e: number[]): number[][];
    function snapToUnit(e: number[]): number[];
}

namespace M4 {
    function fromRowMajorArray(e: number[]): number[][];
    function fromColumnMajorArray(e: number[]): number[][];
}

namespace S2 {
    function identity(): { x: number; y: number };
    function mult(e: { x: number; y: number }, t: { x: number; y: number }): { x: number; y: number };
    function add(e: { x: number; y: number }, t: { x: number; y: number }): { x: number; y: number };
    function scale(e: { x: number; y: number }, t: number): { x: number; y: number };
}

function absMin(e: number, t: number): number;
function span(e: number, t: number, a: number): number;
function boundHours24(e: number): number;
function fixAngle(e: number): number;
function fixAngle360(e: number): number;
function fixAngles360(e: number[]): number[];
function fixAngles(e: number[]): number[];
function exponentialSmoothing(e: string, t: number, a?: number, o?: number, n?: number): number;
/** Result of a building collision probe at a location. */
interface BuildingCollisionResult {
    location: number[];
    normal: number[];
    altitude: number;
    object: unknown;
}
function getBuildingCollision(e: number[]): BuildingCollisionResult | null;

/** A collision result returned by GeoFS collision probes. */
interface CollisionResult {
    location: number[];
    normal: number[];
    [key: string]: unknown;
}
function xyz2lla(e: number[], t: number[]): number[];
function xy2ll(e: number[], t: number[]): number[];
function lla2xyz(e: number[], t: number[]): number[];
function ll2xy(e: number[], t: number[]): number[];
function clamp(e: number, t: number, a: number): number;
function incrementToStop(e: number, t: number, a: number): number;
function snapToUnit(e: number): number;
function geoDecodeLocation(e: string, t: Function): void;
function lookAt(e: number[], t: number[], a: number[]): number[];
function getURLParameters(): Record<string, string>;
function clone<T>(e: T): T;
function fireBasicEvent(eventName: string): void;

/** Construction options for an Object3D node. */
interface Object3DOptions {
    "3dmodel"?: Cesium.Model;
    animations?: Record<string, unknown>[];
    brakesController?: boolean;
    model?: string;
    name?: string;
    originalScale?: number[];
    points?: Record<string, number[] & { worldPosition: number[] }>;
    position?: number[];
    scale?: number[];
    textures?: { filename: string; index: number }[];
    type?: string;
    [key: string]: unknown;
}
/** A named point on an Object3D with its world position. */
type Object3DPoint = number[] & { worldPosition: number[] };
/** A collision point attached to an Object3D part. */
interface Object3DCollisionPoint {
    contactProperties: {
        damping: number;
        dynamicFriction: number;
        frictionCoef: number;
        lockSpeed: number;
    };
    lastGroundAltitude: number | null;
    part: Object3DOptions & { object3D: Object3D };
    worldPosition: number[];
    wrongAltitude: number | null;
    wrongAltitudeTries: number;
}
/** Structural stand-in for `geofs.fx.light`. */
interface FxLight {
    setVisibility(visible: boolean): boolean;
    setLocation(location: number[]): void;
    destroy(): void;
}

class Object3D {
    constructor(e?: Object3DOptions);
    _name: string;
    _nodeName: string;
    _children: Object3D[];
    _points: Record<string, Object3DPoint>;
    _collisionPoints: Object3DCollisionPoint[];
    visible: boolean;
    _options: Object3DOptions;
    model: Cesium.Model;
    worldRotation: number[][];
    worldPosition: number[];
    worldScale: number[];
    _rotation: number[][];
    _position: number[];
    _scale: number[];
    _initialRotation: number[][];
    _initialPosition: number[];
    _initialScale: number[];
    _modeOnlyRotation: number[][];
    _nodeOrigin: number[];
    _scaleOffset: number;
    _node: Cesium.ModelNode;
    _light: FxLight;
    lla: number[];
    htr: number[];

    reset(): void;
    setInitialRotation(e?: number[]): void;
    setModelOnlyRotation(e?: number[]): void;
    rotateInitialRotation(e?: number[]): void;
    rotate(e: number[]): void;
    rotateX(e: number): void;
    rotateY(e: number): void;
    rotateZ(e: number): void;
    setRotationX(e: number): void;
    setRotationY(e: number): void;
    setRotationZ(e: number): void;
    rotateParentFrameX(e: number): void;
    rotateParentFrameY(e: number): void;
    rotateParentFrameZ(e: number): void;
    getRotation(): number[][];
    setInitialPosition(e?: number[]): void;
    setInitialScale(e?: number | number[]): void;
    scale(e: number | number[], t?: boolean): void;
    setPosition(e: number[]): void;
    translate(e: number[]): void;
    setTranslation(e: number[]): void;
    setScale(e: number | number[], t?: boolean): void;
    getScale(): number[];
    setOpacity(e: number): void;
    setScaleOffset(e: number, t?: boolean): void;
    getPosition(): number[];
    getLocalPosition(): number[];
    resetAnimatedTransform(): void;
    resetRotationMatrix(): void;
    setPoint(e: string, t: number[]): void;
    setVectorWorldPosition(e: Object3DPoint): number[];
    compute(e: number[]): void;
    render(e: number[]): void;
    setModel(e: Cesium.Model): void;
    getModel(e?: unknown): Cesium.Model;
    getNode(): Cesium.ModelNode | undefined;
    getNodePosition(): number[];
    getNodeRotation(): number[][];
    setLight(e: FxLight): void;
    getWorldFrame(): number[][];
    getWorldPosition(): number[];
    getLlaLocation(): number[];
    addChild(e: Object3D): void;
    setVisibility(e: boolean, t?: boolean): void;
    findModelInAncestry(): Cesium.Model;
    getParent(): Object3D;
    propagateToTree(e: string, t: string[]): void;
    destroy(): void;

    static utilities: {
        getPointLla(e: number[], t?: number[]): number[];
    };
}

class rigidBody {
    mass: number;
    s_inverseMass: number;
    minLinearVelocity: number;
    minAngularVelocity: number;
    impulseQueue: { force: number[]; torque: number[] }[];
    v_linearVelocity: number[];
    v_angularVelocity: number[];
    v_totalForce: number[];
    v_totalTorque: number[];
    v_prevLinearVelocity: number[];
    v_prevAcceleration: number[];
    v_prevAngularVelocity: number[];
    v_acceleration: number[];
    v_jerk: number[];
    v_angularAcceleration: number[];
    v_localInvInertia: number[];
    gravityForce: number[];
    m_worldInvInertiaTensor: number[][];
    savedLinearVelocity: number[];
    savedAngularVelocity: number[];

    reset(): void;
    setMassProps(e: number, t: number[] | number): void;
    getLinearVelocity(): number[];
    getAngularVelocity(): number[];
    getLinearAcceleration(): number[];
    getAngularAcceleration(): number[];
    setLinearVelocity(e: number[]): void;
    setAngularVelocity(e: number[]): void;
    setLinearAcceleration(e: number[]): void;
    setAngularAcceleration(e: number[]): void;
    getVelocityInLocalPoint(e: number[]): number[];
    getForceInLocalPoint(e: number[]): number[];
    applyCentralForce(e: number[]): void;
    applyTorque(e: number[]): void;
    applyForce(e: number[], t: number[]): void;
    applyCentralImpulse(e: number[]): void;
    applyTorqueImpulse(e: number[]): void;
    applyImpulse(e: number[], t: number[]): void;
    queueImpulse(e: number[], t: number[]): void;
    clearImpulseQueue(): void;
    applyImpulseQueue(): void;
    computeJacobian(e: number, t: number, a: number[], o: number[]): number;
    computeImpulse(e: number, t: number, a: number[], o: number[]): number[];
    integrateVelocities(e: number): void;
    integrateTransform(e: number): void;
    updateInertiaTensor(): void;
    setCurrentAcceleration(e: number, t: number): void;
    clearForces(): void;
    saveState(): void;
    restoreState(): void;
}

class PID {
    constructor(p: number, i: number, d: number);
    _kp: number;
    _ki: number;
    _kd: number;
    _minOutput: number;
    _maxOutput: number;
    _target: number;
    _integral: number;
    _previousInput: number;

    set(target: number, min: number, max: number): void;
    initialize(current: number, target: number): void;
    compute(current: number, dt: number): number;
    reset(): void;
}

class Overlay {
    constructor(e: OverlayDef, t?: Overlay | null, a?: Record<string, unknown>);
    definition: OverlayDef;
    parent: Overlay | null;
    container: HTMLElement;
    compositor: HTMLElement;
    compositorLayer: HTMLElement;
    children: Overlay[];
    opacity: number;
    rotation: number;
    position: Vec2;
    size: Vec2;
    anchor: Vec2;
    scale: Vec2;
    offset: Vec2;

    create(): void;
    destroy(): void;
    hide(): void;
    show(): void;
    setVisibility(e: boolean): void;
    setOpacity(e: number): void;
    animate(e?: AnimationDef | AnimationDef[]): void;
    translateIcon(e: number, t: string): void;
    scaleAllProperties(): void;
    scaleAndPlace(e?: number | number[], t?: number | number[], a?: number | number[], o?: boolean): void;
    place(e?: number | number[], t?: number | number[]): void;
    scaleFromParent(e: number): Vec2;
    positionFromParentRotation(): Vec2;
}

/** The global GeoFS HUD indicator class. */
type GeoFSIndicatorClass = typeof Indicator;

class Indicator {
    constructor(e: InstrumentDef);
    definition: InstrumentDef;
    overlay: Overlay;
    visibility: boolean;
    scale(): void;
    show(): void;
    hide(): void;
    setVisibility(e: boolean): void;
    updateCockpitPosition(): void;
    update(e?: number): void;
    destroy(): void;
}

interface AnimationDef {
    type: string;
    value?: string;
    ratio?: number;
    offset?: number;
    min?: number;
    max?: number;
    function?: string;
    eq?: number | string;
    notEq?: number | string;
}

interface OverlayDef {
    url?: string;
    class?: string;
    anchor?: { x: number; y: number };
    position?: { x: number; y: number };
    size?: { x: number; y: number };
    rescale?: boolean;
    rescalePosition?: boolean;
    animations?: AnimationDef[];
    overlays?: OverlayDef[];
    alignment?: { x?: string; y?: string };
}

interface InstrumentDef {
    name: string;
    container?: string;
    stackX?: boolean;
    stackY?: boolean;
    group?: string;
    compositors?: string;
    visibility?: boolean;
    cockpit?: {
        position: { x: number; y: number; z: number };
        scale: number;
    };
    animations?: AnimationDef[];
    overlay?: OverlayDef;
    onInit?: () => void;
    onDestroy?: () => void;
    onUpdate?: () => void;
    onShow?: () => void;
    onHide?: () => void;
}

class Validator {
    isValid(coordinates: string): boolean;
    validate(coordinates: string): boolean;
    checkContainsNoLetters(coordinates: string): void;
    checkValidOrientation(coordinates: string): void;
    checkNumbers(coordinates: string): boolean;
    checkAnyCoordinateNumbers(coordinateNumbers: string[]): void;
    checkEvenCoordinateNumbers(coordinateNumbers: string[]): void;
    checkMaximumCoordinateNumbers(coordinateNumbers: string[]): void;
}

class CoordinateNumber {
    constructor(coordinateNumbers: string[]);
    sign: number;
    degrees: number;
    minutes: number;
    seconds: number;
    milliseconds: number;
    normalizeCoordinateNumbers(coordinateNumbers: string[]): number[];
    normalizedSignOf(number: number): number;
    detectSpecialFormats(): void;
    toDecimal(): number;
}

class Coordinates {
    constructor(coordinateString: string);
    coordinates: string;
    latitudeNumbers: string[] | null;
    longitudeNumbers: string[] | null;
    latitude: number;
    longitude: number;
    validate(): boolean;
    parse(): number;
    groupCoordinateNumbers(): void;
    extractCoordinateNumbers(coordinates: string): string[];
    extractLatitude(): number;
    extractLongitude(): number;
    coordinateNumbersToDecimal(coordinateNumbers: string[]): number;
    latitudeIsNegative(): RegExpMatchArray | null;
    longitudeIsNegative(): RegExpMatchArray | null;
    getLatitude(): number;
    getLongitude(): number;
}

/** The last completed flight record persisted by GeoFS. */
interface LastFlight {
    coordinates: number[];
    aircraftId: number;
    liveryId: string;
}

namespace geofs {
    let debugOn: boolean;
    let version: number;
    let isApp: boolean;
    let PRODUCTION: boolean;
    let killCache: string;
    let mainAirportList: Record<string, number[]>;
    let url: string;
    let localUrl: string;
    let retroOn: boolean;
    let groundElevation: number;
    let waveHeight: number;
    let waveVerticalSpeed: number;
    let groundIsWater: boolean;
    let waterIsSea: boolean;
    let frameNumber: number;
    let pause: boolean;
    let COMFrequencies: Record<string, Record<string, number>>;
    let frameCallbackStack: Record<string, {
        callbacks: Record<number, (time: number) => void>;
        lastId: number;
        maxExecutionTime?: number;
        lastIndex: number;
    }>;
    let treeServerExtension: string;
    let treeTileset: string;
    let WGS84TileSize: number;
    /** Record of content includes keyed by name. */
    let includes: Record<string, unknown>;
    let initialRunways: number[][];
    /** True once GeoFS finished booting and the aircraft is available. */
    let isReady: boolean;
    /** Simulation pause state (mirrors togglePause()/isPaused()). */
    let paused: boolean;
    /**
     * Global major-runway database: lon cell -> lat cell -> runway rows.
     * Rows are positional ([length, width, heading, lat, lon, …]) and carry
     * no airport identity.
     */
    let majorRunwayGrid: Record<string, Record<string, number[]>>;
    /** Loads another aircraft by id; returns false when GeoFS rejects it. */
    function setAircraft(e: number | string): boolean;
    /** Pauses/resumes the simulation. */
    function setPaused(e: boolean): void;
    let initialCoordinates: { 0: number, 1: number, 2: number, 3: number, 4: boolean }; // {0: 31.86196550220764, 1: 35.22646086580915, 2: 0, 3: 11.783107529145402, 4: true}
    let lastFlightDefault: Partial<LastFlight>;
    let lastFlight: LastFlight;
    let lastFlightCoordinates: number[];
    let absolutePause: boolean;
    let userPause: boolean;
    let pauseLevel: number;
    let cautiousWithTerrain: boolean;
    let preferenceInitialized: boolean;
    let autoStart: boolean;
    let manualStart: boolean;
    let isMobileDevice: boolean;
    let forceMobileMode: boolean;
    let lastTime: number | null;
    let viewport: HTMLElement;
    let canvas: JQuery;
    let resizeHandlers: Record<string, Function>;
    let resizeHandlersIndex: number;
    let resizeTimeout: number;
    let viewportWidth: number;
    let viewportHeight: number;
    let viewportDimensions: { x: number; y: number };
    let currentVisibility: number;
    let overlayClassToOpacityMap: Record<string, number>;

    interface PreferencesKeyboard {
        sensitivity: number;
        exponential: number;
        mixYawRoll: boolean;
        recenterPitch: boolean;
        recenterRoll: boolean;
        steerWithRoll: boolean;
        keys: Record<string, { keycode: number; label: string }>;
    }

    interface PreferencesMouse {
        sensitivity: number;
        exponential: number;
        reverse: boolean;
        mixYawRoll: boolean;
        steerWithRoll: boolean;
    }

    interface PreferencesJoystick {
        sensitivity: number;
        exponential: number;
        mixYawRoll: boolean;
        steerWithRoll: boolean;
        lowerThrottleReverse: number;
        axis: { pitch: number; roll: number; yaw: number; throttle: number };
        multiplier: { pitch: boolean; roll: boolean; yaw: boolean; throttle: boolean };
        calibration: Record<string, unknown>;
        buttons: Record<number | string, string>;
    }

    interface PreferencesOrientation {
        sensitivity: number;
        exponential: number;
        mixYawRoll: boolean;
        steerWithRoll: boolean;
        axis: { pitch: number; roll: number; yaw: number };
        multiplier: { pitch: boolean; roll: boolean; yaw: boolean };
    }

    interface PreferencesTouch {
        sensitivity: number;
        exponential: number;
        mixYawRoll: boolean;
        steerWithRoll: boolean;
        axis: { pitch: number; roll: number; yaw: number };
        multiplier: { pitch: boolean; roll: boolean; yaw: boolean };
    }

    interface PreferencesCamera {
        headMotion: boolean;
        followMotion: boolean;
        smooth: boolean;
    }

    interface PreferencesWeatherAdvanced {
        clouds: number;
        fog: number;
        windSpeed: number;
        windSpeedMS?: number;
        windSpeedKts?: number;
        windDirection: number;
        turbulences: number;
        cloudBase?: number;
        cloudThickness?: number;
        fogCeiling?: number;
        precipitationAmount?: number;
        thermals?: number;
    }

    interface PreferencesWeather {
        sun: boolean;
        localTime: number;
        season: number;
        manual: boolean;
        quality: number;
        advanced: PreferencesWeatherAdvanced;
    }

    interface PreferencesGraphicsAdvanced {
        resolutionScale: number;
        viewingDistance: number;
        tileCacheSize: number;
        fxaa: boolean;
        msaaSamples: number;
        globeLighting: boolean;
        waterSSR: boolean;
        PBRshaders: boolean;
        shadowQuality: number;
        dropShadow: boolean;
        softShadows: boolean;
        cloudDensity: number;
        screenEffects: boolean;
    }

    interface PreferencesGraphics {
        quality: number;
        slaveQuality?: number;
        enhanceColors: number;
        volumetricClouds: boolean;
        advancedAtmosphere: boolean;
        waterEffect: boolean;
        cityLights: boolean;
        vegetation: boolean;
        buildings: boolean;
        contrails: boolean;
        dataProvider: string;
        advanced: PreferencesGraphicsAdvanced;
        runways?: boolean;
    }

    interface PreferencesAudio {
        sound: boolean;
        volume: number;
        alarms: number;
    }

    interface PreferencesInterface {
        transparent: boolean;
        showYokeCursor: boolean;
        drawFlightPath: boolean;
        recenterMap: boolean;
        largeMap?: boolean;
    }

    interface PreferencesATC {
        level: number;
        volume: number;
    }

    interface PreferencesCopilot {
        enabled: boolean;
        voice: string | null;
        volume: number;
        readingFrequency: number;
    }

    interface Preferences {
        aircraft: string;
        coordinates: string;
        controlMode: "mouse" | "keyboard" | "joystick" | "orientation" | "touch" | string;
        keyboard: PreferencesKeyboard;
        mouse: PreferencesMouse;
        joystick: PreferencesJoystick;
        orientation: PreferencesOrientation;
        touch: PreferencesTouch;
        camera: PreferencesCamera;
        weather: PreferencesWeather;
        graphics: PreferencesGraphics;
        audio: PreferencesAudio;
        interface: PreferencesInterface;
        copilot: PreferencesCopilot;
        atc?: PreferencesATC;
        simBriefUsername?: string;
        crashDetection: boolean;
        showPapi: boolean;
        multiplayer: boolean;
        showCommunityMultiplayer: boolean;
        adsb: boolean;
        chat: boolean;
        sound: boolean;
        volume: number;
        recorderLength: number;
        simulationSpeed: number;
        mobile?: boolean;
        [key: string]: unknown;
    }

    let preferences: Preferences;
    let preferencesDefault: Preferences;
    let preferencesKeycodeLookup: Record<number, string>;
    let localStorage: Storage;

    let aircraftList: Record<string, {
        name: string;
        dir?: string;
        path?: string;
        multiplayerFiles?: string;
        local?: boolean;
        community?: boolean;
    }>;
    let PBRshadersOn: boolean;
    let groundClosureSpeed: number;
    let oldRelativeAltitude: number;
    let airportServer: string;
    let srtmServer: string;
    let ionkey: string;
    let buildingServer: string;
    let buildingServerExtension: string;
    let buildingTileset: string | null;
    let domain: string;
    let preferredCompositor: string;
    let skipResetConfirmation: boolean;
    let splashTimeout: number;
    let tips: string[];
    let userRecord: {
        id: number | string;
        sessionId: string;
        callsign?: string;
        muteList?: string;
        muteListMap: Record<string, unknown>;
        licenseid?: string;
    };
    let isNight: boolean;
    let isSnowy: boolean;
    let isSnow: boolean;
    let season: string;
    let vrOn: boolean;
    let XRFov: number | null;
    let waterDepth: number | null;
    let relativeAltitude: number;
    let withinCollisionRange: boolean;
    let renderLoop: Function;
    let XRSession: XRSession | null;
    let androidViewerOptions: Record<string, unknown>;
    let iosViewerOptions: Record<string, unknown>;
    let platform: string | null;
    let lookAroundValue: number;
    let lookUpDownValue: number;
    let simpleShadowOn: boolean;
    let shadowsDisabled: boolean;
    let keepAliveInterval: number;
    let probbingTimeout: number;
    let terrainProbingDuration: number;
    let forcePreferenceResetOnVersionChange: boolean;
    let splashVisible: boolean;
    let splashReadyListener: Function | null;

    function init(): void;
    function start(e?: number, t?: number[]): void;
    function unload(): void;
    function showSplash(): void;
    function hideSplash(): void;
    function armSplashTimeout(): void;
    function hideSplashWhenReady(): void;
    function initLoggedInUser(): void;
    function terrainProbbingDone(): void;
    function probeTerrain(): void;
    function togglePause(): void;
    function isPaused(): boolean;
    function doPause(e?: number, t?: boolean): void;
    function undoPause(e?: number): void;
    function frameCallback(e: number): void;
    function flyTo(e: number[], t?: boolean): void;
    function flyToCamera(): void;
    function resetFlight(): void;
    function getViewportDimentions(): void;
    function removeResizeHandler(e: number): void;
    function handleResize(): void;
    function addResizeHandler(e: Function, t?: { resizeHandlerId?: unknown }): void;
    function initPreferences(): void;
    function isPreferencePanelOpen(): boolean;
    function saveFlight(e?: number): void;
    function clearSavedFlight(): void;
    function savePreferences(): void;
    function savePreferencesPanel(): void;
    function resetPreferences(e?: boolean): void;
    function readPreferences(e?: Function): void;
    function populateCopilotVoices(): void;
    function populateButtonAssignments(): void;
    function populateAxesAssignments(): void;
    function populateKeyAssignments(): void;
    function preferencesDebugInfo(): void;
    function preferencesTestJoystick(): boolean;
    function preferencesTestOrientation(): boolean;
    function preferencesStartFeedback(): void;
    function preferencesStopFeedback(): void;
    function destroyPreferencePanel(): void;
    function cancelPreferencesPanel(): void;
    function setPreferenceFromInput(e: JQuery): void;
    function setPreferenceValues(e?: JQuery | HTMLElement | string, t?: boolean): void;
    function WGS84Coord2tile(e: number, t: number, a: number): { x: number; y: number };
    function coord2tile(e: number, t: number, a: number): { x: number; y: number };
    function coord2CenterTile(e: number, t: number, a: number): { x: number; y: number };
    function coord2tileQuad(e: number, t: number, a: number): { x: number; y: number }[];
    function coord2tileGrid(e: number, t: number, a: number, o: number, n?: number): { x: number; y: number }[];
    function tile2Grid(e: number, t: number): { x: number; y: number }[];
    function tile2coord(e: number, t: number, a: number): { lat: number; lon: number };
    function getLatLonMatrixcoord(e: number, t: number, a: number): string;
    function visibilityCycle(): void;
    function setInputHandlers(selector: JQuery | HTMLElement | string): void;
    function getAltitudeAtPointFromCollisionResult(e: CollisionResult, t: number[]): number;
    function getNormalFromCollision(e: number[] | { normal: number[]; [key: string]: unknown }, t: unknown): number[];
    function useSimpleShadow(e: boolean): void;
    function disableShadows(): void;
    function enableShadows(): void;
    function initializePreferencesPanel(): void;
    function fromHeadingPitchRoll(heading: number, pitch: number, roll: number): Cesium.Quaternion;
    function headingPitchRollScaleToFixedFrame(position: Cesium.Cartesian3, heading: number, pitch: number, roll: number, scale: number[]): number[];
    function selectDropdown(selectElement: HTMLSelectElement, value: string | number): void;
    function getLink(): void;

    namespace airports {
        let qualityLevels: Record<number, Record<number, { range: number; altitude: number }>>;
        let taxiwayDefaultWidth: number;
        let taxiwayLightElevation: number;
        let taxiwayLightBillboardOptions: Record<string, unknown>;
        function init(): void;
        function update(e: number[]): void;
    }

    namespace alarms {
        let channels: Record<number | string, { label: string; toPlay?: string | null; playing?: string | null }>;
        let VSDownThreshold: number;
        let defaults: Record<string, unknown>;
        let apDisconnectHandler: Function;
        let flyToHandler: Function;
        let lastArmedCallout: number | null;
        let soundPlaying: boolean;
        let definitions: Record<string, unknown>;
        function init(t?: Record<string, unknown>): void;
        function configure(t?: Record<string, unknown>): void;
        function update(t: number): void;
        function setChannelSound(channel: number | string, soundId: string | null): void;
        function playAlarms(): void;
        function stopAlarms(): void;
        function destroy(): void;
    }

    namespace configuration {
        let defaults: Record<string, unknown>;
        let current: Record<string, unknown>;
        let google: Record<string, unknown>;
        function applyConfiguration(e?: Record<string, unknown>): void;
    }

    class simple3DTileProvider {
        constructor(e: Record<string, unknown>);
        tilingScheme: Cesium.TilingScheme;
        options: Record<string, unknown>;
        tiles: Record<string, unknown>;
        update(e: number[]): void;
        loadTile(e: string): void;
        unloadTile(e: string): void;
        destroy(): void;
        coords2tile(e: number, t: number, a: number): { x: number; y: number };
        tile2coords(e: number, t: number, a: number): number[];
    }

    class shadow {
        constructor(e: string, t: number[]);
        scale: number[];
        shadow: api.Model;
        context: Record<string, unknown>;
        shadowOffset: number;

        createShadow(e: string, t: number[]): void;
        setLocationRotation(e: number[], t: number[]): void;
        destroy(): void;
    }

    class tileManager {
        constructor(e: Record<string, unknown>);
        server: string;
        tileSize: number;
        zoomLevel: number;
        maxZoomLevel: number;
        sizeInPixels: number;
        backgroundColor: string;
        useDataView: boolean;
        sizeInTiles: number;
        canvasAPI: api.Canvas;
        tileSizeAtZoom: number[];
        initialized: boolean;
        tileCoordinates: { x: number; y: number; level: number }[];
        originAtZoom: { x: number; y: number; level: number }[];
        originTileId: string;
        ready: boolean;
        dataView: DataView | null;
        origin: { lat: number; lon: number };
        end: { lat: number; lon: number };
        pixelGeographicSize: { lat: number; lon: number };

        update(e: number, t: number): void;
        prepareDataView(): void;
        coordsToPixels(e: number, t: number): { x: number; y: number } | undefined;
        getSubTilePixel(e: number, t: number, a: number, o: number, n: number): { x: number; y: number };
        getTilePixel(e: number, t: number, a: number, o: number, n: number): { x: number; y: number };
        getTileImageData(e: number, t: number, a: number, o: number, n: number, r: number, s: number): ImageData;
        getImageDataFromCoords(e: { x: number; y: number }, t: { x: number; y: number }): ImageData;
        pixelsToCoords(e: { x: number; y: number }, t: { x: number; y: number }): void;
    }

    namespace api {
        let march2019theTwentyFirst: number;
        let halfADayInSeconds: number;
        let overlayBaseZIndex: number;
        let ALTITUDE_RELATIVE: string;
        let RELATIVE_TO_TERRAIN: string;
        let CLAMP_TO_GROUND: string;
        let nativeMouseHandling: boolean;
        let maximumUpsamplingResolution: number;
        let viewer: Cesium.Viewer;
        let terrainProviderName: string;
        let imageryProviderName: string;
        let googleTileset: Cesium.Cesium3DTileset;
        let hdOn: boolean;
        let dataProvider: string;
        let renderingSettings: Record<string, unknown>;
        let camera: Cesium.Camera;
        let labels: Cesium.LabelCollection;
        let billboards: Record<string, Cesium.BillboardCollection>;
        let models: Cesium.PrimitiveCollection;
        let waterMask: Record<string, unknown>;
        let precisionTime: number;
        let experimentalPBR: boolean;
        let fovSSEFactor: number;
        let fovSSEExponent: number;
        let mapMaxZoom: number;
        let mapTooltipOptions: Record<string, unknown>;
        let toolTipPositioning: number[][];
        let instanceCollections: Record<string, unknown>;
        let modelInstances: Record<string, unknown>;
        let legacyFog: { heights: number[]; densities: number[] };
        let gts: Cesium.Cesium3DTileset;
        let cachedImageryProviders: Record<string, unknown>;
        let buildingModels: Cesium.PrimitiveCollection;
        let shadowDarkness: number;

        function initWorld(e: string, t?: Record<string, unknown>): Cesium.Viewer;
        function destroyWorld(): void;
        function triggerExplicitRendering(): void;
        function addFrameCallback(e: Function, t?: string, a?: number): number;
        function removeFrameCallback(e: number, t?: string): void;
        /** Registers a callback for a named GeoFS lifecycle event. */
        function addCallback(e: string, t: Function): void;
        /** Pauses/resumes the simulation through the public API. */
        function pause(e: boolean): void;
        function frameCallbackWrapper(e: number, t?: number): void;
        function setOutsideShadowDistance(e: number): void;
        function configureOutsideView(): void;
        function configureInsideView(): void;
        function setGlobeLighting(e: boolean): void;
        function setDynamicLighting(e: boolean): void;
        function setPBRshaders(e: boolean): void;
        function setSceneLight(e: Record<string, unknown>, t?: number): void;
        function setWaterEffect(e: boolean): void;
        function setVegetation(e: boolean): void;
        function setBuildings(e: boolean): void;
        function setHD(e: boolean): void;
        function setGT(e: boolean): Promise<void>;
        function updateGT(e: number[]): void;
        function updateLegacyFog(): void;
        function getFOVSSEFactor(e: number): number;
        function applyFOVToTilesets(e: number): void;
        function reverserGeocode(e: string, t: (lat: number, lon: number) => void): void;
        function testIfMobileDevice(): boolean;
        function hasTouch(): boolean;
        function hasOrientation(): boolean;
        function getPlatform(): string | null;
        function doRetro(): void;
        function getModelTextureReference(e: Cesium.Model, t: string): unknown;
        function setShaderTexture(e: Cesium.Model, t: string, a: string, o?: unknown): void;
        function destroyShader(e: unknown): void;
        function wireSSRUniforms(e: unknown): void;
        function initializeUniforms(e: Record<string, unknown>, t?: string, a?: string): Record<string, unknown>;
        function setShadowDarkness(e: number): void;
        function currentSunOcclusion(): number;
        function setDataProvider(e: string): void;
        function setTerrainProvider(e: unknown, t?: string): void;
        function setImageryProvider(e: unknown, t?: boolean, a?: number, o?: number, n?: number, r?: string): unknown;
        function setGoogleTiles(e: boolean): Promise<void>;
        function updateGoogleTiles(e: number[]): void;
        function setDebugImageryProvider(): void;
        function setTimeAndDate(e: number, t?: number): void;
        function setClock(e: Date): void;
        function isWebXRAvailable(): boolean;
        function toggleVr(): void;
        function enhanceColors(e?: number): void;
        function setImageryColorModifier(e: string, t: Record<string, unknown>): void;
        function removeImageryColorModifier(e: string): void;
        function applyImageryColorModifiers(): void;
        function setImageryBrightness(e: number): number;
        function setImageryContrast(e: number): number;
        function setImagerySaturation(e: number): number;
        function setImageryHue(e: number): number;
        function setImageryGamma(e: number): number;
        function setAtmosphereColorModifier(e: string, t: Record<string, unknown>): void;
        function removeAtmosphereColorModifier(e: string): void;
        function applyAtmosphereColorModifiers(): void;
        function showSun(): void;
        function hideSun(): void;
        function advancedRenderingQuality(): void;
        function renderingQuality(e?: number, t?: boolean): void;
        function adaptativeRenderingQuality(): void;
        function useNativeShadows(e: boolean): void;
        function useNativeAtmosphere(e: boolean): void;
        function addLabel(e: string, t?: number[], a?: Record<string, unknown>): Cesium.Entity;
        function updateLabelText(e: Cesium.Entity, t: string): void;
        function makeLabelTextSafe(e: string): string;
        function removeLabel(e: Cesium.Entity): void;
        function setLabelPosition(e: Cesium.Entity, t: number[]): void;
        function getGuarantiedGroundAltitude(e: number[]): Promise<number[]>;
        function getFastTerrainElevation(e: number[]): number;
        function getGroundAltitude(e: number[], t?: unknown): number;
        function getGroundNormal(e: number[], t?: unknown): number[];
        function generateShader(e: Record<string, unknown>, t?: string): unknown;
        function getShaderTextureList(e: Cesium.Model, t: string): string[];
        function generateUniforms(e: Record<string, unknown>, t: string): Record<string, unknown>;
        function loadModel(e: Cesium.Model | string): Promise<Cesium.Model>;
        function addModelToWorld(e: Cesium.Model): void;
        function addModelInstance(e: string, t: Record<string, unknown>, a: string): void;
        function commitInstanceCollection(e: string): void;
        function destroyInstanceCollection(e: string): void;
        function setModelTextureFromCanvas(e: Cesium.Model, t: HTMLCanvasElement, a?: number): void;
        function changeModelTexture(e: Cesium.Model, t: string, a: unknown): void;
        function getModelTexture(e: Cesium.Model, t: string): unknown;
        function setEmissiveFactor(e: Cesium.Model, t: number[] | number, a?: unknown): void;
        function toggleModelShadow(e: Cesium.Model, t: boolean): void;
        function removeModelFromWorld(e: Cesium.Model): void;
        function setModelVisibility(e: Cesium.Model, t: boolean): boolean;
        function setModelColor(e: Cesium.Model, t: number, a: number, o: number, n: number): boolean | void;
        function setModelOpacity(e: Cesium.Model, t: number): boolean;
        function destroyModel(e: Cesium.Model): void;
        function setModelElevation(e: Cesium.Model, t: number): void;
        function setModelPositionOrientationAndScale(e: Cesium.Model, t?: number[] | null, a?: number[] | null, o?: number | number[] | null): void;
        function getModelNode(e: Cesium.Model, t: string): Cesium.ModelNode;
        function setModelRotationPosition(e: Cesium.Model, t: number[][] | null, a: number[] | null): void;
        function setNodeRotationTranslationScale(e: Cesium.ModelNode, t: number[][] | null, a: number[] | null, o: number[] | null, n?: boolean): void;
        function setNodeScale(e: Cesium.ModelNode, t: number[]): void;
        function setNodeVisibility(e: Cesium.ModelNode, t: boolean): boolean;
        function getNodePosition(e: Cesium.ModelNode, t?: boolean): number[];
        function getNodeOriginalMatrix(e: Cesium.ModelNode, t?: boolean): number[];
        function getNodeRotation(e: Cesium.ModelNode): number[][];
        function initAndGetCamera(): Cesium.Camera;
        function getFOV(e: Cesium.Camera): number;
        function setFOV(e: Cesium.Camera, t: number): void;
        function setCameraPositionAndOrientation(e: Cesium.Camera, t: number[], a: number[]): void;
        function getCameraLla(e: Cesium.Camera): number[];
        function setCameraLookAt(e: Cesium.Camera, t: number[]): void;
        function getHeading(e: Cesium.Camera): number;
        function getTilt(e: Cesium.Camera): number;
        function debug(e: boolean): void;
        function getPositionFromScreenCoords(e: number, t: number): number[];
        function getDistanceFromScreenCoords(e: number, t: number, a: number[]): number;
        function getModelFromScreenCoords(e: number, t: number): Cesium.Model;
        function getNodeNameFromScreenCoords(e: number, t: number): string | null;
        function getLlaFromScreencoordDepth(e: number, t: number, a: number): number[] | undefined;
        function getScreenCoordFromLla(e: number[]): { x: number; y: number } | undefined;
        function xyz2lla(e: number[], t: number[]): number[];
        function takeCanvasScreenShot(e: HTMLAnchorElement): void;
        function notify(e: string, t?: string, a?: unknown): void;
        function postMessage(e: unknown): void;

        class Model {
            constructor(e: string | Cesium.Model, t?: Record<string, unknown>);
            loadedPromise: Promise<void>;
            readyPromise: Promise<void>;
            forceZup: boolean;
            detroyed: boolean;
            ready: boolean;
            _model: Cesium.Model;
            addToWorld(): void;
            removeFromWorld(): void;
            getReadyPromise(): Promise<void>;
            isReady(): boolean;
            getNode(e: string): Cesium.ModelNode;
            setOpacity(e: number): void;
            setRotation(e: number, t?: number): void;
            setScale(e: number | number[]): void;
            setPositionOrientationAndScale(e: number[] | null, t?: number[] | null, a?: number | number[] | null): void;
            setLocation(e: number[]): void;
            translate(e: number[]): void;
            rotate(e: number[]): void;
            scale(e: number | number[]): void;
            setColor(e: Cesium.Color): void;
            setShadows(e: boolean): void;
            setCssColor(e: string): void;
            setEmissiveFactor(e: number[] | number, t?: unknown): void;
            setNodeOverlayRenderPass(e: string, t?: unknown): void;
            addShader(e: unknown, t: unknown): unknown;
            setTextureFromCanvas(e: HTMLCanvasElement, t: unknown): unknown;
            changeTexture(e: string, t: unknown): unknown;
            setVisibility(e: boolean): boolean;
            hide(): void;
            show(): void;
            setNodeVisibilityByName(e: string, t: boolean): boolean;
            destroy(): void;
            remove(): void;
        }

        class billboard {
            constructor(e?: number[], t?: string, a?: Record<string, unknown>);
            _billboard: unknown;
            _lla: number[];
            _options: Record<string, unknown>;
            opacity: number;
            scale: number;
            rotationFixCallback: number;
            setUrl(e: string): void;
            setVisibility(e: boolean): void;
            setColor(e: Cesium.Color): void;
            setCssColor(e: string): void;
            setOpacity(e: number): void;
            setRotation(e: number): void;
            setScale(e: number): void;
            setLocation(e: number[]): void;
            getLla(): number[];
            fixCameraRotation(): void;
            destroy(): void;
        }

        class groundTexture {
            constructor(e?: number[], t?: string, a?: Record<string, unknown>);
            _entity: Cesium.Entity;
            lla: number[];
            _options: Record<string, unknown>;
            opacity: number;
            scale: number;
            setUrl(e: string): void;
            setVisibility(e: boolean): void;
            setColor(e: Cesium.Color): void;
            setOpacity(e: number): void;
            setRotation(e: number): void;
            setScale(e: number): void;
            setLocation(e: number[]): void;
            getLla(): number[];
            destroy(): void;
        }

        class Canvas {
            constructor(e: Record<string, unknown>);
            canvas: HTMLCanvasElement;
            width: number;
            height: number;
            context: CanvasRenderingContext2D;
            _options: Record<string, unknown>;
            patchSize: number;
            images: Record<number | string, HTMLImageElement>;
            imageIndex: number;
            imagesToLoad: number;
            imagesLoaded: number;
            loadTiles(e: string | string[]): Promise<void>;
            paintAndResolve(e: Function): void;
            clear(e?: string): void;
            loadImage(e: string, t?: number | string): HTMLImageElement;
            drawRotatedSprite(e: { image: HTMLImageElement; x: number; y: number; angle?: number; scale?: number }): void;
            drawSprite(e: { image: HTMLImageElement; x: number; y: number; scale?: number }): void;
            getImageAsURLData(): string | void;
            destroy(): void;
        }

        class FlatRunwayTerrainProvider {
            constructor(e: Record<string, unknown>);
            baseProvider: unknown;
            regions: Record<string, unknown>;
            tiles: Record<string, unknown>;
            defaultMinFlatteningLevel: number;
            minFlatteningLevel: number;
            maximumLevel: number;
            flatten: boolean;
            readonly availability: unknown;
            readonly credit: unknown;
            readonly _tileCredits: unknown[];
            readonly errorEvent: unknown;
            readonly hasMetadata: boolean;
            readonly _layers: unknown;
            readonly hasVertexNormals: boolean;
            readonly requestMetadata: boolean;
            readonly requestVertexNormals: boolean;
            readonly hasWaterMask: boolean;
            readonly _ready: boolean;
            readonly ready: boolean;
            readonly readyPromise: Promise<boolean>;
            readonly tilingScheme: Cesium.TilingScheme;
            getLevelMaximumGeometricError(e: number): number;
            getTileDataAvailable(e: number, t: number, a: number): boolean;
            setMaximumLevel(e: number): void;
            addRunway(e: Record<string, unknown>): void;
            requestTileGeometry(t: number, a: number, o: number, n: unknown): unknown;
            getPromise(t: number, a: number, o: number): Promise<unknown>;
        }

        class cssCompositorLayer {
            constructor(e: string | null, t: boolean);
            container: string;
            _element: HTMLElement;
            inline: boolean;
            rotation: number;
            positionX: number;
            positionY: number;
            frame: { x: number; y: number };
            size: { x: number; y: number };
            offset: { x: number; y: number };
            image?: HTMLImageElement;
            _mask?: HTMLImageElement;
            naturalSize?: { x: number; y: number };
            setDrawOrder(e: number): void;
            setUrl(e: string): void;
            setMask(e: string): void;
            setText(e: string): void;
            setTitle(e: string): void;
            setClass(e: string): void;
            setStyle(e: string): void;
            loaded(): void;
            setFrameSize(e: { x: number; y: number }): void;
            setVisibility(e: boolean): void;
            setAnchor(e: { x: number; y: number }): void;
            setRotationCenter(e: { x: number; y: number }): void;
            setSize(e: { x: number; y: number }): void;
            setPosition(e: { x: number; y: number }): void;
            setPositionX(e: number): void;
            setPositionY(e: number): void;
            setOffset(e: { x: number; y: number }): void;
            setTranslation(e: { x: number; y: number }): void;
            setOpacity(e: number): void;
            setRotation(e: number): void;
            getElement(): HTMLElement;
            destroy(): void;
        }

        class canvasCompositorLayer {
            constructor(e: Record<string, unknown>, t: cssCompositorLayer | null);
            compositor: cssCompositorLayer;
            rotation: number;
            opacity: number;
            anchor: number[];
            origin: number[];
            position: number[];
            size: number[];
            frameSize: number[];
            rotationCenter: number[];
            offset: number[];
            drawOrder?: number;
            image?: HTMLImageElement;
            clip?: { x: number; y: number; width: number; height: number };
            mask?: HTMLImageElement;
            maskNaturalSize?: number[];
            maskCenter?: number[];
            text?: string;
            title?: string;
            visibility?: boolean;
            sprite?: number[];
            translation?: number[];
            setDrawOrder(e: number): void;
            setUrl(e: string): void;
            setMask(e: string, t?: unknown): void;
            setText(e: string): void;
            setTitle(e: string): void;
            setClass(e: string): void;
            setStyle(e: string): void;
            loaded(): void;
            setFrameSize(e: { x: number; y: number }): void;
            setVisibility(e: boolean): void;
            setAnchor(e: { x: number; y: number }): void;
            setRotationCenter(e: { x: number; y: number }): void;
            setSize(e: { x: number; y: number }): void;
            setPosition(e: { x: number; y: number }): void;
            setPositionX(e: number): void;
            setPositionY(e: number): void;
            setOffset(e: { x: number; y: number }): void;
            setTranslation(e: { x: number; y: number }): void;
            setOpacity(e: number): void;
            setRotation(e: number): void;
            getElement(): HTMLElement;
            destroy(): void;
        }

        namespace analytics {
            function init(): void;
            function event(e: string, t: string, a?: string, o?: number): void;
        }

        namespace waterDetection {
            let initialized: boolean;
            let canvasAPI: Canvas | null;
            let blur: number;
            let backgroundColour: string;
            let depthSlope: number;
            let depthOffset: number;
            let tileSize: number;
            let zoomLevel: number;
            let lastTileURL: string | null;
            let lastDepth: number;
            let tileOrigin: number[];
            let pixelGeographicSize: number[];
            function create(): void;
            function reset(): void;
            function getWaterDepth(e: number, t: number): number | null;
            function destroy(): void;
        }

        namespace color {
            function pixelToHex(e: number[]): string;
            function bytesToHex(e: number, t: number, a: number, o?: number): string;
            function compareRGBBytes(e: number[], t: number[]): boolean;
            function mix(e: number[], t: number[], a: number): number[];
            function mixArray(e: number[], a: number): number[];
        }

        namespace map {
            let defaultMarker: marker | null;
            let markerByMinZoom: marker[];
            let markerLayers: Record<string, unknown>;
            let defaultLayer: unknown;
            let path: number[][];
            let flightPathOn: boolean;
            let _map: unknown;
            let _holder: HTMLElement;
            let icons: Record<string, unknown>;
            let genericPopupIsOpenForIOS: boolean;
            function init(e: HTMLElement, t?: number, a?: number): void;
            function updateMap(e: number, t: number, a?: number[]): void;
            function getCenterLla(e?: unknown, t?: unknown): number[];
            function getPixelSize(): { x: number; y: number };
            function llaToPixel(e: number[]): { x: number; y: number };
            function getIcon(e: string, t: unknown): unknown;
            function addLayer(e: string): unknown;
            function addLayeredMarker(e: string, t: unknown): void;
            function getVisibleTiles(e: unknown, t: number): Record<string, boolean>;
            function showTile(e: unknown, t: string): void;
            function hideTile(e: unknown, t: string): void;
            function updateMarkerLayers(): void;
            function updateMarkerVisibility(): void;
            function getCoordsFromMouseEvent(e: unknown): number[];
            function isGenericPopupOpen(): boolean;
            function closeGenericPopup(): void;
            function openGenericPopup(e: string, t: number[]): void;
            function closeAllPopups(): void;
            function setTooltipVisibility(e: boolean): void;
            function addImageLayer(e: string, t: number, a?: number[][]): unknown;
            function removeImageLayer(e: unknown): void;
            function createPath(e?: number[][], t?: number[][], a?: unknown): unknown;
            function createGreatCirclePath(e?: number[][], t?: unknown, a?: unknown, o?: unknown): unknown;
            function clearPath(e?: number[][]): void;

            class marker {
                constructor(e: Record<string, unknown>);
                _marker: unknown;
                label?: string;
                addToMap(e?: unknown, t?: unknown): void;
                removeFromMap(): void;
                update(e?: number, t?: number, a?: number, o?: string): void;
                destroy(): void;
                resetTooltip(): void;
            }
        }

        namespace color {
            function pixelToHex(e: number[]): string;
            function bytesToHex(e: number, t: number, a: number, o?: number): string;
            function compareRGBBytes(e: number[], t: number[]): boolean;
            function mix(e: number[], t: number[], a: number): number[];
            function mixArray(e: number[], t: number): number[];
        }

        namespace compositors {
            let css: {
                new(e?: Record<string, unknown>, t?: boolean): {
                    name: string;
                    createLayer(e: string | null, t: boolean): cssCompositorLayer;
                    render(): void;
                    destroy(): void;
                }
            };
            let canvas: {
                new(e: Record<string, unknown>, t: cssCompositorLayer | null): {
                    container: string;
                    _element: HTMLElement;
                    canvasAPI: Canvas;
                    layers: canvasCompositorLayer[];
                    name: string;
                    createLayer(e: string | null, t: boolean): canvasCompositorLayer;
                    render(): void;
                    destroy(): void;
                }
            };
        }
    }

    namespace trees {
        let qualityLevels: number[];
        let screenSpaceErrorLevels: number[];
        let maxLevels: number;
        let alphaCutoutShadows: boolean;
        let simple3DTileProvider: simple3DTileProvider;
        let tileset: Cesium.Cesium3DTileset;
        let shader: unknown;
        let seasonChangeHandlerSet: boolean;
        function init(): void;
        function getScreenSpaceError(e: number[]): number;
        function updateScreenSpaceError(e: number[]): void;
        function updateQuality(e?: number): void;
        function addTrees3DTiles(e?: Record<string, unknown>): Promise<void>;
        function makeTextureURL(): string;
        function updateSeasonTextures(season: string): void;
        function update(e: number[]): void;
        function destroy(): void;
    }

    namespace buildings {
        let GLSLReflection: boolean;
        let qualityLevels: number[];
        let screenSpaceErrorLevels: number[];
        let maxLevels: number;
        let tileset: Cesium.Cesium3DTileset;
        let loadId: number;
        let buildingsShader: unknown;
        let simple3DTileProvider: simple3DTileProvider;
        function init(): void;
        function update(e: number[]): void;
        function makeTextureURL(): string;
        function updateTextures(): void;
        function getScreenSpaceError(): number;
        function updateScreenSpaceError(): void;
        function updateQuality(): void;
        function addBuilding3DTiles(): Promise<void>;
        function destroy(): void;
    }

    namespace runways {
        let nearRunways: Record<string, runway>;
        let runwaysCheckTimeout: number;
        let tempRunways: Record<string, runway>;
        /** Full runway collection: keyed by id, or a plain array of records. */
        let runways: Record<string, runway> | runway[];
        let lastRunwayTestLocation: number[];
        let runwayNumberLimit: number;
        let refreshRate: number;
        let refreshDistanceThreshold: number;
        let modelVisibility: boolean;
        let defaultPadding: number;
        let defaultWidth: number;
        let defaultLength: number;
        let tileLength: number;
        let modelRunwayWidth: number;
        let thresholdToAimingPoint: number;
        let thresholdLength: number;
        let modelVerticalOffset: number;
        let imageryLayers: Cesium.ImageryLayer[];
        let imageryOpacity: number;
        function init(): void;
        function redraw(): void;
        function refresh(): void;
        function reset(): void;
        function getNearestRunway(e: number[]): runway | null;
        function getNearRunways(e: number[], t?: number, a?: number): runway[];
        function setRunwayDistance(e: number[], t: unknown[]): void;
        function setRunwayModelVisibility(e: boolean): void;
        function toggleRunwayCircuit(e: string): void;
        function setCircuitVisibility(e: boolean): void;
        function generateRunwayId(e: string[]): string;
        function newRunwayFromNavaidId(e: string): runway;
        function newRunwayFromNavaidObject(e: Record<string, unknown>, t?: string): runway;
        function newRunwayFromGridRecord(e: number[], t: string): runway;

        class runway {
            constructor(e: number[], t?: string, a?: boolean);
            id: string;
            icao: string;
            location: number[];
            heading: number;
            lengthFeet: number;
            widthFeet: number;
            padding: number;
            headingRad: number;
            lengthMeters: number;
            widthMeters: number;
            threshold1: number[];
            meterLengthLocal: number[];
            meterlla: number[];
            lengthInLla: number[];
            meterWidthLocal: number[];
            meterWidthLla: number[];
            widthInLla: number[];
            meterAcrossInLla: number[];
            threshold2: number[];
            aimingPointLla1: number[];
            aimingPointLla2: number[];
            lightsOn: boolean;
            lights: FxLight[];
            PAPIs: unknown[];
            localStepXm: number;
            localStepYm: number;
            stepX: number[];
            stepY: number[];
            setElevation(e?: number): void;
            showCircuit(): void;
            destroyCircuit(): void;
            hideCircuit(): void;
            turnLightsOn(): void;
            addLightRow(e: number[], t: number[][], a: number): void;
            turnLightsOff(): void;
            addPAPIs(): void;
            generateRunwayModel(): void;
            destroyRunwayModel(): void;
            destroyLights(): void;
            destroyPAPIs(): void;
            destroy(): void;
        }
    }

    namespace runwaysLights {
        let lightBillboardOptions: Record<string, unknown>;
        let papiBillboardOptions: Record<string, unknown>;
        let lightElevation: number;
        let thresholdLightTemplate: [number[], number | "length"][];
        let templateCenter: number[];
        function turnAllOff(): void;
        function turnAllOn(): void;
        function updateAll(): void;

        class PAPI {
            constructor(e: number[], t: number[]);
            lights: FxLight[];
            heightAboveGround: number;
            location: number[];
            refresh(): void;
            destroy(): void;
        }
    }

    namespace animation {
        let values: Record<string, number>;
        function getRampRatio(e: number[], t: number): number;
        function getRampValue(e: number[], t: number): number;
        function resetValues(e: Record<string, number>): void;
        function getValue(e: string): number;
        function setValue(e: string, t: number): number;
        function filter(e: number[], t?: number): number;
    }

    namespace utils {
        let timeProvider: Performance | DateConstructor;
        let lastNow: number;
        let functionsMap: Record<string, Function>;
        let morseMap: Record<string, string>;
        let easingFunctions: Record<string, Function>;
        function fastNow(): number;
        function now(): number;
        function updateTime(e: number, t: number): boolean;
        function hourStamp(): number;
        function llaDistanceInMeters(e: number[], t: number[], a?: number[]): number;
        function llaDistanceInMeters3D(e: number[], t: number[], a?: number[]): number;
        function executeOnceWithinTime(e: Function, t: number): void;
        function throttleWithDefault(e: Function, t: unknown, a: number, o: unknown): unknown;
        function pivotArray(e: number[]): Record<string, number>;
        function htrFromHeadingNormal(e: number, t: number[]): number[];
        function hash(e: string): number;
        function hashCode(e: string): string;
        function displayAltitude(e: number): string;
        function parseAltitude(e: string | number): number | null;
        function stickyRounding(e: number, t: number): number;
        function knotsToMach(e: number): number;
        function machToKnots(e: number): number;
        function msToMach(e: number): number;
        function machToMs(e: number): number;
        function machToIAS(mach: number, altitude?: number): number;
        function IAStoMach(ias: number, altitude?: number): number;
        function IASToTAS(ias: number, altitude?: number): number;
        function TASToIAS(tas: number, altitude?: number): number;
        function sortLocationByDistance(e: number[], t: number[]): number[][];
        function distanceBetweenLocations(e: number[], t: number[]): number;
        function bearingBetweenLocations(e: number[], t: number[]): number;
        function lookAt(e: number[], t: number[], a?: unknown): number[];
        function limitRate(e: number, t: number, a: number, o: number): number;
        function textToMorse(e: string): string;
        function isWebglSupported(): WebGLRenderingContext | false;
        function getFunctionFromString(e: string): Function | undefined;
        function booleanToBinary(e: boolean): number;
        function toFixedFloat(e: number, t: number): number;
        function arrayToFixed(e: number[], t: number): number[];
        function wordToDigit(e: string): number | string;
        function capitalizeFirstLetter(e: string): string;
    }

    namespace ajax {
        function post(e: string, t: unknown, a: Function, o?: Function): unknown;
    }

    namespace perlin {
        let size: number;
        let gradient: number[][];
        let normalizationRatio: number;
        function lerp(e: number, t: number, a: number): number;
        function dotGridGradient(e: number, t: number, a: number, o: number): number;
        function get(e: number, t: number, a: number): number;
    }

    /** An engine part object as exposed on the aircraft instance. */
    interface EngineObject {
        rpm: number;
        on: boolean;
        startup?: boolean;
        shutdown?: boolean;
        invRPMRange?: number;
        N1?: number;
        N2?: number;
        EGT?: number;
        thrust?: number;
        throttle?: number;
        propPitch?: number;
        mixture?: number;
        engineType?: string;
        [key: string]: unknown;
    }
    /** A catalogue entry for an aircraft definition. */
    interface AircraftListEntry {
        id: string;
        name: string;
        dir?: string;
        path?: string;
        multiplayerFiles?: string;
        local?: boolean;
        community?: boolean;
    }

    namespace aircraft {
        let _default: number;
        let defaultDefinition: Record<string, unknown>;
        let instance: Aircraft;
        /** Aircraft catalogue: keyed by id, or a plain array of records. */
        let list: Record<string, AircraftListEntry> | AircraftListEntry[];
        /** Loads another aircraft by id; returns false when GeoFS rejects it. */
        function loadAircraft(e: number | string): boolean;

        namespace engine {
            function init(engineObj: EngineObject): void;
            function update(engineObj: EngineObject, dt: number): void;
            function getThrustFromPropeller(engineObj: EngineObject): number;
            function turnOn(): void;
            function turnOff(): void;
        }

        class Aircraft {
            constructor(e: number[]);
            id: string;
            aircraftRecord: { fullPath: string } | null;
            engine: EngineObject;
            engines: EngineObject[];
            brakesOn: boolean;
            /**
             * Named animation values updated by the flight model.
             * `parkingBrake` mirrors `brakesOn` (1 when the parking brake is engaged).
             */
            animationValue: Record<string, number>;
            groundContact: boolean;
            llaLocation: number[];
            lastLlaLocation: number[];
            collResult: CollisionResult;
            relativeAltitude: number;
            htr: number[];
            htrAngularSpeed: number[];
            airVelocityDirection: number[];
            trueAirSpeed: number;
            definition: Record<string, unknown>;
            setup: Record<string, unknown>;
            controllers: Record<string, { recenter: boolean; sensitivity: number; ratio: number }>;
            parts: Record<string, unknown>;
            models: Cesium.Model[];
            airfoils: unknown[];
            balloons: unknown[];
            wheels: unknown[];
            collisionPoints: Object3DCollisionPoint[];
            lights: unknown[];
            suspensions: unknown[];
            manipulators: Record<string, Function>;
            object3d: Object3D;
            boundingSphereRadius: number;
            rigidBody: rigidBody;
            shadow: geofs.shadow | null;
            liveryId: string | null;
            fullPath: string;
            crashed: boolean;
            crashNotified: boolean;
            arrestingCableContact: { collisionPoint: number[]; normal: number[]; type: string; object: unknown } | null;
            launchBarContact: unknown;
            onCatapult: boolean;
            stalling: boolean;
            angleOfAttackDeg: number;
            oldAltitude: number;
            envelopeTemp: number;
            maxAngularVRatio: number;
            absoluteStartAltitude?: boolean;
            startAltitude?: number;
            startOnGround?: boolean;
            getCurrentCoordinates(): number[];
            addShadow(): boolean;
            removeShadow(): void;
            loadDefault(e?: string): void;
            parseRecord(e: string): unknown;
            change(e?: string, t?: string, a?: boolean, o?: unknown): Promise<void>;
            loadLivery(e: string | null): void;
            loadWithLivery(e: string, t: number[] | null, a?: string): Promise<void>;
            load(e: string, t: number[] | null, a?: boolean, o?: unknown): Promise<void>;
            init(e: Record<string, unknown>, t?: number[], a?: boolean, o?: unknown): void;
            setVisibility(e: boolean): void;
            unloadAircraft(): void;
            reset(e?: boolean): void;
            place(e: number[], t?: number[]): void;
            placeParts(e?: unknown): void;
            placePart(e: unknown): void;
            render(): void;
            startEngines(engineIndex?: number, side?: string): void;
            stopEngines(engineIndex?: number, side?: string): void;
            setEngines(engineIndex?: number, side?: string, action?: "start" | "stop"): void;
            update(dt: number): void;
            updateEmission(): void;
            startEngine(): void;
            stopEngine(): void;
            addOffsets(e: number[], t: number): void;
            fixCockpitScale(e: number): void;
            crash(): void;
        }
    }

    namespace objects {
        let on: boolean;
        let currentTileCoords: { x: number; y: number };
        let zoomLevel: number;
        let objectList: unknown[];
        let collidableObjectList: unknown[];
        let collidableObject: boolean;
        let collidableInterval: number;
        function init(): void;
        function update(e: number[]): void;
        function destroy(): void;
        function preProcessObjects(): void;
        function unloadModels(): void;
        function loadModels(e?: unknown): void;
        function updateDayNightTextures(e: boolean): void;
        function updateCollidables(): void;
        function areCollidableObjectAtLocation(e: number[], t?: unknown): boolean;
        function getAltitudeAtLocation(lla: number[], ignoreThickness?: boolean): number;
        function move(e: number, t?: number, a?: number, o?: number): void;
        function rotate(e: number, t?: number): void;
        function scale(e: number, t?: number): void;
        function getLla(e: number | string): number[];
        function getHtr(e: number | string): number[];
        function getScale(e: number | string): number[];
    }

    namespace camera {
        let cam: Cesium.Camera;
        let animations: Record<string, { active: boolean; [key: string]: unknown }>;
        let stationModes: string[];
        let modes: unknown[];
        let definitions: Record<string, unknown>;
        let minFOV: number;
        let maxFOV: number;
        let FOVIncrement: number;
        let FOVSmallIncrement: number;
        let lla: number[];
        let htr: number[];
        let hasMoved: boolean;
        let currentMode: number;
        let currentModeName: string;
        let currentDefinition: unknown;
        let currentView: string;
        let worldPosition: number[];
        let openSlave: boolean;
        let motionRange: number;
        let rotationRange: number;
        let defaultFOV: number;
        let currentFOV: number;
        let groundAltitude: number;
        let radianRoll: number;
        let dotAircraftForward: number;
        function init(e?: unknown): void;
        /** Switches the active camera view by index. */
        function setCurrentView(e: number): void;
        /** Points the camera at another object (e.g. a freshly loaded plane). */
        function setTarget(e: unknown): void;
        function setFOV(e: number): void;
        function increaseFOV(e?: number): void;
        function decreaseFOV(e?: number): void;
        function reset(): void;
        function cycle(): void;
        function set(e: number, t?: string): void;
        function lookAround(e?: number, t?: number): boolean;
        function rotate(e?: number, t?: number, a?: number): boolean;
        function translate(e?: number, t?: number, a?: number): boolean;
        function setPosition(e?: number, t?: number, a?: number): boolean;
        function setOffsets(e?: number, t?: number, a?: number): void;
        function isHandlingMouseRotation(): boolean;
        function setRotation(e?: number, t?: number, a?: number): boolean;
        function saveRotation(): void;
        function saveOffset(): void;
        function setToNeutral(): void;
        function setGroundAltitude(): void;
        function avoidGround(): void;
        function getFlytToCoordinates(): number[][];
        function update(e: number): void;
        function openSlaveWindow(e: number): void;
        function updateSlaveData(): void;
    }

    namespace autopilot {
        let on: boolean;
        let mode: string;
        let speedMode: string;
        let PIDs: Record<string, unknown>;
        let values: { course: number; altitude: number; speed: number; IAS: number; verticalSpeed: number };
        let defaults: Record<string, unknown>;
        let definition: Record<string, unknown>;
        let currentNAVUnit: unknown;
        let VNAV: boolean;
        let targetVerticalSpeed: number;
        function init(): void;
        function setMode(e?: string): void;
        function setCourse(e: number, t?: boolean): void;
        function setAltitude(e: number, t?: boolean): void;
        function setSpeed(e: number, t?: boolean): void;
        function setSpeedMode(e: string): void;
        function setVerticalSpeed(e: number | null): void;
        function update(e: number): void;
        function toggle(): void;
        function resetPIDs(): void;
        function turnOn(): void;
        function turnOff(): void;

        namespace UI {
            function init(): void;
            function update(): void;
        }
    }

    let flightPlan: {
        mapPath: number[][];
        waypointArray: unknown[];
        isInitialized: boolean;
        isOpen: boolean;
        trackedWaypoint: unknown;
        departure: unknown;
        destination: unknown;
        totalDistance: number;
        totalTime: number;
        DMEMargin: number;
        legColor: string;
        activeLegColor: string;
        init(): void;
        toggle(): void;
        open(): void;
        close(): void;
        gotoWaypoint(e: number): void;
        selectWaypoint(e: number): void;
        moveWaypoint(e: number, t: number): void;
        deleteWaypoint(e: number): void;
        refreshWaypoints(): void;
        searchWaypoint(e: unknown): void;
        closeWaypointDropdown(): void;
        generateWaypointDropdown(e: string, t: unknown[], a?: string): void;
        createWaypointHTML(e: unknown): void;
        setWaypointAltitude(e: unknown, t: number): void;
        setWaypointSpeed(e: unknown, t: number): void;
        setFixDistance(e: number, t: unknown[]): void;
        addNavaidAsWaypoint(e: unknown, t: string, a?: unknown): void;
        addFixAsWaypoint(e: string, t: number[], a?: string): void;
        update(e: number): void;
        paste(e?: unknown): Promise<void>;
        copy(): Promise<void>;
        importSimBrief(): void;
        "import"(e: unknown): void;
        "export"(): string;
        upload(e: HTMLInputElement): void;
        download(e: HTMLAnchorElement): void;
        clear(): void;
    };

    namespace nav {
        let navaidsAndRunwaysLoaded: boolean;
        let fixesLoaded: boolean;
        let FixesLoaded: boolean;
        let fixes: Record<string, unknown>;
        let allRunways: unknown[];
        let navaids: unknown[];
        let navaidsICAOMap: Record<string, unknown[]>;
        let frequencies: unknown[];
        let units: Record<string, unknown>;
        let currentNAVUnit: unknown;
        let currentNAVUnitName: string | null;
        let HDG: number;
        let ADFManCourse: number;
        let types: Record<string, unknown>;
        function init(): void;
        function loadFixes(): void;
        function loadNavaidsAndRunways(): void;
        function addNavaid(e: unknown): unknown;
        function getNavaid(e: number | string): unknown;
        function removeNavaid(e: number): void;
        function addWaypoint(e: number[], t: string, a?: string): unknown;
        function addGPSFIX(e: number[], t: string): unknown;
        function generateGPSFIXNavaid(e: number[], t: string, a?: string, o?: string): unknown;
        function selectNavaid(e: number, t?: boolean): void;
        function setNAVMode(e: string | null, t?: string, a?: boolean): void;
        function setNavaid(e: unknown, t?: string): void;
        function setOBS(e: string | null, t: number | string, a?: number | null, o?: boolean): void;
        function setHDG(e: number | null, t: number, a?: boolean): void;
        function setADFManCourse(e: number | null, t: number): void;
        function clear(e?: string): void;
        function isNavaidInRange(e: unknown): boolean;
        function update(e: number): void;
        function computeBearingToNavaid(e: unknown): number;
        function updateUnit(e: number, t: string): void;
        function setUnitAnimationValue(e: unknown, t: string): void;
    }

    namespace radio {
        let visible: boolean;
        let pushToTalk: boolean;
        let units: Record<string, unknown>;
        let frequencyScanInterval: number;
        let COMFrequencyRange: number[];
        let NAVFrequencyRange: number[];
        let ADFFrequencyRange: number[];
        let tunableCOMFrequencies: unknown[];
        let activeCOMFrequency: unknown;
        let identSequencer: unknown;
        let navKnob: unknown;
        let adfKnob: unknown;
        let OBSKnob: unknown;
        let comKnob: unknown;
        function init(): void;
        function loadCOMFrequencies(): void;
        function scanUnitFrequency(e: string): unknown;
        function scanFrequenciesAround(): void;
        function tuneCOMFrequency(e: number | null, t: number | null, a?: string): void;
        function tuneNAVFrequency(e: number | null, t: number | null, a: string): void;
        function tuneADFFrequency(e: number | null, t?: number | null): void;
        function displayNAVFrequency(e: string | null, t?: string): void;
        function displayCOMFrequency(e: number | null, t?: string): void;
        function toggleCOM(e?: string): void;
        function isCOMOn(e?: string): boolean;
        function displayADFFrequency(e?: string): void;
        function displayOBS(e: number | string): void;
        function clear(e?: string): void;
        function enableUnitIdent(e: string): void;
        function disableAllIdent(): void;
        function startIdent(e: string): void;
        function stopIdent(e?: string): void;
        function update(e: number): void;
        function toggle(): void;
        function show(): void;
        function hide(): void;

        namespace atc {
            let ATCMessages: unknown[];
            let ATCMessagesLength: number;
            function init(): void;
            function callAI(e: string): void;
        }
    }

    namespace map {
        let dontMoveTimeoutValue: number;
        let dontMove: boolean;
        let dontMoveTimeout: number;
        let lastMapUpdate: number;
        let standalone: boolean;
        let exported: boolean;
        let externalWindow: unknown;
        let ownerDocument: Document;
        let tooltipVisibility: boolean;
        let weatherOverlay: unknown;
        let mapUpdateInterval: number;
        let minimumPanRatio: number;
        let cloudLayerUpdatePeriod: number;
        let navaidsLayer: unknown;
        let planeMarker: unknown;
        let mapActive: boolean;
        let ATCMode: boolean;
        let runwayMarkerRadius: number;
        let icons: Record<string, unknown>;
        function init(e?: unknown, t?: number, a?: number): void;
        function runwayMarkerPopup(e: unknown): string;
        function navaidMarkerPopup(e: unknown): string;
        function resize(): void;
        function addRunwayMarker(e: unknown): void;
        function addNavaidMarker(e: unknown): unknown;
        function getLocationPopupContent(e: number[]): string;
        function mapClickHandler(e: unknown): void;
        function setMouseClickBehavior(): void;
        function stopMap(): void;
        function startMap(): void;
        function stopMovingMap(e?: boolean): void;
        function setMapSize(): void;
        function exportMap(): void;
        function reImportMap(): void;
        function openExternalWindow(e: Function, t: Function): unknown;
        function closeExternalWindow(): void;
        function updateMap(e: number[], t?: number, a?: boolean): void;
        function moveTo(e: number[], t: number, a?: unknown, o?: unknown): void;
        function updatePlaneMarker(e: number, t: number, a: number): void;
        function addPlayerMarker(e: string, t: string, a: string): unknown;
        function updatePlayerMarker(e: string, t: number[], a: string, o: string, n: string, r: string | number): void;
        function deletePlayerMarker(e: string): void;
        function toggleATCMode(): void;
        function setTooltipVisibility(e: boolean): void;
        function showWeather(): void;
        function hideWeather(): void;
    }

    namespace fx {
        let globeLoaded: boolean;
        let precisionTime: number;
        let maxTimeSinceLastParticleEmission: number;
        let maxParticlePerFrame: number;
        let texture2url: Record<string, string>;
        let particleEmitters: Record<string, ParticleEmitter>;
        let particles: Record<string, Particle>;
        function setParticlesColor(color: Cesium.Color): void;

        namespace atmosphere {
            let color: Cesium.Color;
            let dayColor: Cesium.Color;
            let nightColor: Cesium.Color;
            let brightness: number;
            let postProcessingStageSet: boolean;
            let realPlanetRadius: number;
            let planetRadius: number;
            let atmosphereThickness: number;
            let planetRadiusOffset: number;
            let cloudLayerPosition: number;
            function create(e?: boolean, t?: number, a?: boolean, o?: boolean, n?: boolean): void;
            function addPostProcessingStage(): void;
            function reset(): void;
            function update(e: number[], t?: boolean): void;
            function setConditions(e: number[], t: number): void;
            function setVolumetricFog(e: number, t: number, a: number): void;
            function setFogColor(e?: number, t?: number): void;
            function setFogDensity(e: number): void;
            function destroy(): void;
        }

        namespace cloudManager {
            let instance: unknown;
            let cloudCoverToCloudNumber: number;
            let clouds: Record<string, Cloud>;
            let numberOfClouds: number;
            let maxNumberOfClouds: number;
            let currentID: number;
            let fullCover: CloudCover | null;
            function init(e: number[]): void;
            function spawnClouds(): void;
            function triggerUpdate(): void;
            function update(e: number[], t: number): void;
            function setCloudsBrightness(e: number): void;
            function setCloudColors(e: number | null, t: number | null, a: number | null, o?: number, n?: unknown): void;
            function setCloudCover(e: number): void;
            function setNumberOfClouds(e: number): void;
            function setCeiling(e: number): void;
            function destroyLastCloud(): void;
            function destroyAllClouds(): void;
            function destroy(): void;
        }

        class Cloud {
            constructor(e?: number[], t?: Record<string, unknown>);
            _id: number;
            _type: Record<string, unknown>;
            _location: number[];
            _entity: Cesium.Entity;
            create(e?: number[]): void;
            setCeiling(e: number): void;
            setColor(e: Cesium.Color): void;
            move(e: number[]): void;
            setLocation(e: number[]): void;
            update(): void;
            destroy(): void;
        }

        class CloudCover {
            constructor(e: number[]);
            entity: api.Model | null;
            create(e: number[]): void;
            setColor(e: Cesium.Color): void;
            setLocation(e: number[]): void;
            update(): void;
            destroy(): void;
        }

        namespace precipitation {
            let type: string;
            let amount: number;
            let speed: number;
            let visible: boolean;
            let model: string;
            let customShader: unknown;
            let apiModel: api.Model | null;
            let motionOffset: number;
            function init(): void;
            function create(e: string, t: number): void;
            function update(e: number[], t: number): void;
            function show(): void;
            function hide(): void;
            function destroy(): void;
        }

        namespace globe {
            let material: Cesium.Material;
            let postProcessingStage: Cesium.PostProcessStage;
            let waterFX: boolean;
            let waterSSR: boolean;
            let cityLights: boolean;
            let quality: number;
            let dayHorizonColors: number[][];
            let dayAzimutColors: number[][];
            let timeRatio: number;
            function create(e?: boolean, t?: boolean, a?: boolean, o?: boolean): void;
            function loadWaterTexture(e: string, t: string): void;
            function setConditions(e: number, t?: unknown): void;
            function setColours(e: Cesium.Color, t: Cesium.Color): void;
            function update(e: number[]): void;
            function destroy(): void;
        }

        namespace water {
            let material: Cesium.Material;
            let postProcessingStage: Cesium.PostProcessStage;
            function create(): void;
            function setConditions(e: number): void;
            function setColours(e: Cesium.Color, t: Cesium.Color): void;
            function update(e: number[]): void;
            function getWaveHeight(e: number, t: number, a: number): number;
            function destroy(): void;
        }

        namespace wake {
            let emitter: ParticleEmitter | null;
            function create(): void;
            function update(e: number, t: number): void;
            function destroy(): void;
        }

        class ParticleEmitter {
            constructor(options: Record<string, unknown>);
            turnOn(): void;
            turnOff(): void;
            destroy(): void;
        }

        class Particle {
            constructor(e: Record<string, unknown>, t?: ParticleEmitter);
            currentLocation: number[];
            destroy(): void;
        }

        class light {
            constructor(location: number[], type: string, options: Record<string, unknown>);
            lightBillboard: api.billboard;
            destroy(): void;
        }

        namespace dayNightManager {
            let sunColor: Cesium.Color;
            function init(): void;
            function update(e?: number[], t?: number): void;
        }
    }

    let debug: {
        logStack: string[];
        logStackMaxLength: number;
        fps: number | string;
        placingObjectId: string;
        atmosphereSize: number[];
        atmosphereResolution: number[];
        init(): void;
        turnOn(): void;
        afterWorldInit(): void;
        turnOff(): void;
        watch(e: string, t: unknown): void;
        error(e: unknown, t?: string): void;
        log(e: string): void;
        "debugger"(): void;
        "throw"(e: unknown): void;
        alert(e: string, t?: unknown): void;
        stackLog(e: string): void;
        update(e: number): void;
        loadAxis(): void;
        placeProbe(e: number[]): void;
        loadProbe(): void;
        placeAxis(e: number[][], t: number[]): void;
        toggleDebug(): void;
        drawAtmosphere(e?: number[]): void;
    };

    namespace mobile {
        let on: boolean;
        let configuration: Record<string, unknown>;
        function init(): void;
        function configure(): void;
        function turnOn(): void;
        function turnOff(): void;
        function setMobileMode(): void;
    }

    namespace speech {
        let initialized: boolean;
        let synthesis: SpeechSynthesis;
        let recognitionListeners: Function[];
        let availableVoices: SpeechSynthesisVoice[];
        let selectedVoice: SpeechSynthesisVoice | null;
        let pitch: number;
        let rate: number;
        let volume: number;
        let recognition: unknown;
        let textSpoken: string | null;
        let wordsSpoken: string[] | null;
        let commandSpoken: string | null;
        let valueSpoken: string | null;
        function init(e?: unknown): void;
        function getVoices(): SpeechSynthesisVoice[];
        function setLanguage(e: string): void;
        function setVoice(e: number | null, t: string): void;
        function getVoice(e: number, t?: string): SpeechSynthesisVoice;
        function speak(e: string, t?: unknown): void;
        function cancel(): void;
        function startRecognition(): void;
        function stopRecognition(): void;
        function addRecognitionListener(e: Function): void;
        function destroy(): void;
    }
}

namespace flight {
    let currentAltitudeTestContext: unknown;
    let pastAltitudeTestContext: unknown;
    let elevationAtPreviousLocation: number;
    let skipCollisionResponse: boolean;
    let arrestingHookDiscardVelocity: number;
    let arrestingHookDiscardLength: number;
    let minPenetrationThreshold: number;
    function setAnimationValues(e: number, t: number): void;
    function terrainElevationManagement(e?: number): void;
    function reset(e: number): void;
    function tick(a: number, t: number, e: number): void;

    let recorder: {
        tape: unknown[];
        rate: number;
        maxLength: number;
        playing: boolean;
        currentStep: number;
        lastRecordTime: number;
        pathDrawDistanceThreshold: number;
        mapPath: unknown[];
        pathColors: unknown[];
        lastDrawnLla: number[] | null;
        liveRecord: unknown;
        deltaRecord: unknown;
        paused: boolean;
        init(): void;
        record(): void;
        makeRecord(e?: number, t?: number[], a?: number[]): unknown;
        setRecorderDuration(): void;
        setTapeLength(e?: number): void;
        clear(): void;
        clearPath(): void;
        setPathDrawState(): void;
        enterPlayback(): void;
        exitPlayback(): void;
        pausePlayback(): void;
        unpausePlayback(): void;
        startPlayback(): void;
        setStep(e: number, t?: string): boolean;
        play(e: number): void;
        drawPath(e: number[], t: number[]): void;
        "import"(e: string): Promise<void>;
        "export"(): string;
        upload(e: HTMLInputElement): void;
        download(e: HTMLAnchorElement): void;
    };

    namespace sharing {
        let targetDT: number;
        let on: boolean;
        let lastRecord: unknown;
        let liveRecord: unknown;
        let deltaRecord: unknown;
        let now: number;
        function start(e?: unknown): void;
        function stop(): void;
        function reset(e?: unknown): void;
        function peerUpdate(e: unknown, t: unknown): void;
        function update(e: number): void;
    }

    namespace interpolator {
        function computeDeltaRecord(e: unknown, t: unknown, a: number, o?: number): unknown;
        function increment(e: unknown, t: unknown, a: number): void;
        function setAircraft(e: unknown): void;
    }
}

namespace controls {
    let states: Record<string, boolean>;
    let mouse: {
        originalX: number;
        originalY: number;
        clickedNode: Cesium.Model;
    };
    let keyboard: {
        rollIncrement: number;
        pitchIncrement: number;
        yawIncrement: number;
        throttleIncrement: number;
        recenterRatio: number;
        override: boolean;
        overrideRudder: boolean;
        exponential: number;
    };
    let touch: { pitch: number; roll: number; yaw: number; throttle: number };
    let multiplier: {
        pitch: number;
        roll: number;
        yaw: number;
        throttle?: number;
    };
    let mixYawRoll: boolean;
    let exponential: number;
    let steerWithRoll: boolean;
    let mode: string;
    let throttleIncrement: number;
    let roll: number;
    let rawPitch: number;
    let pitch: number;
    let yaw: number;
    let throttle: number;
    let throttle1: number | undefined;
    let throttle2: number | undefined;
    let throttle3: number | undefined;
    let throttle4: number | undefined;
    let throttleLeft: number | undefined;
    let throttleRight: number | undefined;
    let mixture: number;
    let mixtureLeft: number | undefined;
    let mixtureRight: number | undefined;
    let propPitch: number | undefined;
    let propPitchLeft: number | undefined;
    let propPitchRight: number | undefined;
    let carbHeat: number;
    let carburatorHeat: number | undefined;
    let reverse: number;
    let reverse1: number | undefined;
    let reverse2: number | undefined;
    let reverse3: number | undefined;
    let reverse4: number | undefined;
    let reverseLeft: number | undefined;
    let reverseRight: number | undefined;
    let lowerThrottleReverse: number | undefined;
    let brakes: number;
    let master: boolean | number | undefined;
    let master1: boolean | number | undefined;
    let master2: boolean | number | undefined;
    let master3: boolean | number | undefined;
    let master4: boolean | number | undefined;
    let masterLeft: boolean | number | undefined;
    let masterRight: boolean | number | undefined;
    let magneto: number | undefined;
    let magnetoLeft: number | undefined;
    let magnetoRight: number | undefined;
    let engine: { on: boolean };
    let elevatorTrim: number;
    let elevatorTrimMin: number;
    let elevatorTrimMax: number;
    let elevatorTrimStep: number;
    let DIRAdjust: number;
    let QNHAdjust: number;
    let gear: { position: number; target: number; delta?: number; positionTarget?: number };
    let flaps: { position: number; target: number; maxPosition: number; delta?: number; positionTarget?: number };
    let flapsPositionTarget: number | undefined;
    let lastFlapsPositionTarget: number | undefined;
    let airbrakes: { position: number; target: number; delta?: number; positionTarget?: number };
    let airbrakesPositionTarget: number | undefined;
    let optionalAnimatedPart: { position: number; target: number; delta?: number; positionTarget?: number };
    let accessories: Record<string, unknown>;
    let wipers: number | undefined;
    let wipersSpeed: number | undefined;
    let steering: number;
    let rawYaw: number;
    let throttleAsReverse: number;
    let shiftKeyPressed: boolean;
    let controlKeyPressed: boolean;
    let altKeyPressed: boolean;
    let mouseOnHold: boolean;
    let manipulator: Record<string, unknown>;
    let wheelManipulator: Record<string, unknown>;
    let axisSetters: {
        none: { label: string; value: null };
        pitch: { label: string; process(a: number): number };
        roll: { label: string; process(a: number): number };
        yaw: { label: string; process(a: number): number };
        throttle: { label: string; process(a: number): number };
        reverse: { label: string; process(a: number): number };
        throttlereverse: { label: string; process(a: number): number };
        brakes: { label: string; process(a: number): number };
        airbrakesPosition: { label: string; process(a: number): void };
        hatView: { label: string; max: number; process(a: number, b: number): void };
        lookAround: { label: string; process(a: number): void };
        lookUpDown: { label: string; process(a: number): void };
        [key: string]: {
            label: string;
            process?: (...args: number[]) => number | void;
            value?: number | null;
            max?: number;
        };
    };
    /** GeoFS control setter: a labelled, callable control action. */
    interface Setter {
      label: string;
      set(): void;
      unset?(): void;
    }
    let setters: {
      none: Setter;
      setBrakes: Setter;
      toggleAutoPilot: Setter;
      toggleParkingBrake: Setter;
      setAirbrakes: Setter;
      setOptionalAnimatedPart: Setter;
      setFlapsUp: Setter;
      setFlapsDown: Setter;
      cycleFlaps: Setter;
      setGear: Setter;
      increaseThrottle: Setter;
      decreaseThrottle: Setter;
      setReverseNone: Setter;
      setReverseFull: Setter;
      toggleReverse: Setter;
      setReverseOnThrottleAxis: Setter;
      setElevatorTrimUp: Setter;
      setElevatorTrimDown: Setter;
      setElevatorTrimNeutral: Setter;
      [key: string]: Setter;
    };
    let manipulatorSetters: Record<string, unknown>;
    let manipulators: Record<string, unknown>;
    let nodeClickHandlers: Record<string, Function>;

    function init(): void;
    function resetWithAircraftDefinition(): void;
    function reset(): void;
    function setMode(e: string): void;
    function trimUp(e?: number): void;
    function trimDown(e?: number): void;
    function update(e: number): void;
    function setPartAnimationDelta(e: number): void;
    function animatePart(e: string, t: number): void;
    function updateMouse(e: number): void;
    function updateKeyboard(e: number): void;
    function updateJoystick(e: number): void;
    function updateOrientation(e: number): void;
    function updateTouch(e: number): void;
    function setEngineThrottles(e?: number, t?: number): void;
    function mouseDownHandler(e: unknown): void;
    function recenter(): void;
    function keyDown(e: unknown): void;
    function keyUp(e: unknown): void;
    function initViewportDimensions(): void;
    function applyManipulator(e: unknown): void;
    function updateManipulator(e: unknown, t: unknown): void;
    function releaseManipulator(e: unknown): void;
    function addNodeClickHandler(e: string, t: Function): void;
    function runNodeClickHandlers(e: string): void;
    function removeNodeClickHandler(e: string): void;
    function clearNodeClickHandlers(): void;

    namespace copilot {
        let initialized: boolean;
        let lastReading: number;
        let spokenHeading: number;
        let spokenAltitude: number;
        let spokenIAS: number;
        function init(): void;
        function update(e: number): void;
        function speechCallback(): void;
        function speak(e: string | string[]): void;
        function command(): void;
        function noComprendo(): void;
        function destroy(): void;
    }

    namespace joystick {
        let deadZoneUp: number;
        let deadZoneDown: number;
        let ready: boolean;
        let sticksNumber: number;
        let calibrationDurationSeconds: number;
        let sticks: Gamepad[];
        let api: typeof navigator.getGamepads;
        let calibrating: boolean;
        let calibratingTime: number;
        let calibrationInterval: number;
        let oldButtonsValue: number;
        let buttons: {
            [key: string]: {
                stick: Gamepad;
                globalId: number;
                id: string;
            };
        };
        let axes: {
            [key: string]: {
                stick: Gamepad;
                globalId: number;
                id: string;
                enabled: boolean;
            };
        };
        let buttonHandlers: [] & {
            [key: string]: [] & {
                [key: string]: () => void;
            };
        };
        function poll(): boolean;
        function init(): void;
        function configure(): void;
        function startCalibration(): void;
        function calibrationStatus(): void;
        function stopCalibration(): void;
        function resetCalibration(): void;
        function checkButton(e: string): boolean;
        function getAxisValue(e: string, t?: number, a?: number): number;
        function addButtonListener(e: string, t: string, a: Function): void;
    }

    namespace orientation {
        let available: boolean;
        let eventListenerSet: boolean;
        let centers: number[] | null;
        let values: number[];
        let generalMultiplier: number;
        let iOSpermissionRequested: boolean;
        let yaw: number;
        function init(): void;
        function setScreenOrientation(): void;
        function requestIOSPermission(): void;
        function fixPitch(e: number[]): void;
        function recenter(): void;
        function isAvailable(): boolean;
        function getNormalizedAxis(e: number): number;
        function getHtr(): number[];
    }
}

namespace geofs {
    namespace ATC {
        let initialized: boolean;
        let enabled: boolean;
        let dataProvider: Record<string, unknown> | null;
        let f: Record<string, unknown>;
        let plan: Record<string, unknown> | null;
        let planKey: string | null;
        let arrivedKey: string | null;
        let ac: Record<string, unknown> | null;
        let cat: Record<string, unknown> | null;
        let wind: { direction: number; speed: number; gust?: number };
        let traffic: unknown[];
        let queue: unknown[];
        let lastMessage: unknown;
        let busyUntil: number;
        let lastSpokeAt: number;
        let lastTick: number;
        let now: number;
        let maxIas: number;
        let paused: boolean;
        let pauseWatch: number | null;
        let resumeMessage: unknown;
        let lastOnLevel: number;
        let atis: Record<string, unknown> | null;
        let atisKey: string | null;
        let atisOnly: boolean;
        let terrainSampler: ((lat: number, lon: number) => number | null) | null;
        let terrainCells: Record<string, number | null>;
        let terrainQueue: unknown[] | undefined;
        let terrainBusy: boolean;
        let terrainDeferred: number;
        let terrainMissing: number;
        let budgetLeft: number;
        let LEVELS: string[];
        let LEVEL: { OFF: number; VECTORS: number; ALARMS: number; TRAFFIC: number; ALL: number };
        let messageLevels: Record<string, number>;
        let preferenceDefaults: { level: number; volume: number };
        let categories: Record<string, unknown>;
        let tickMS: number;
        let routineGapMS: number;
        let callsignSpeech: string;
        let debug: boolean;
        let autoStart: boolean;
        function init(e?: unknown): unknown;
        function start(): unknown;
        function stop(): unknown;
        function toggle(): unknown;
        function setEnabled(e: boolean): unknown;
        function level(): number;
        function setLevel(e: number): number;
        function prefs(): Record<string, unknown>;
        function savePreference(e: string, a: unknown): void;
        function setupPreferences(): void;
        function setDataProvider(e: unknown): unknown;
        function defaultProvider(): unknown;
        function reset(): void;
        function onRelocate(): void;
        function newFlight(e?: unknown): void;
        function update(e: number): void;
        function tick(e: unknown, a: number): void;
        function surfaceWind(): { direction: number; speed: number; gust?: number };
        function normalize(e: unknown): unknown;
        function loadRunwayDatabase(): void;
        function frequencyData(): Record<string, unknown> | null;
        function statusItems(): unknown;
        function getSpeechInventory(): unknown;
        function sayAgain(): void;
        function canTalk(e?: boolean): boolean;
        function send(e: string, a: unknown[], n?: unknown): unknown;
        function compose(e: string, a: unknown): unknown[];
        function buildMessage(e: unknown[]): unknown;
        function fAlt(e: number): unknown;
        function fHeading(e: number): unknown;
        function fSpeed(e: number): unknown;
        function fRunway(e: string): unknown;
        function fFrequency(e: number): unknown;
        function fWind(e?: unknown): unknown;
        function fCallsign(e?: boolean): unknown;
        function sampleHeight(e: number, t: number): number | null;
        function terrainAt(e: number, t: number): number | null;
        function minimumAltitude(e: unknown, t: number, a: number, o?: number): number;
        function checkTerrain(e: unknown, a: number): boolean;
        function checkTerrainClearance(e: unknown, a: number): boolean;
        function prefetchTerrain(e: number): void;

        namespace ui {
            let views: unknown[];
            let mapList: HTMLElement | null;
            let subtitle: HTMLElement | null;
            let showMapPanel: boolean;
            let maxSubtitles: number;
            let subtitleMS: number;
            function init(e?: unknown): void;
            function initMap(): void;
            function createView(e: string, t?: number): unknown;
            function ensureStyles(): void;
            function injectPreferences(): void;
            function syncPreferences(e?: boolean): void;
            function levelLabel(): void;
            function setEnabled(e: boolean): void;
            function message(e: unknown): void;
            function showSubtitle(e: unknown): void;
            function status(e: unknown): void;
        }
    }

    let ATCAudio: {
        current: unknown;
        token: number;
        sources: unknown[];
        timer: number | null;
        clipGap: number;
        pauseGap: number;
        radioEffect: boolean;
        install(): void;
        speak(e: unknown): Promise<void>;
        willPlay(): boolean;
        stop(): void;
        loadClip(e: unknown, t: string): Promise<unknown>;
        playClips(e: unknown[], t?: unknown): Promise<void>;
        outputVolume(): number;
        context(): AudioContext;
    };
}

namespace weather {
    let METARProxy: string;
    let realTimeCloudTexture: string;
    let realTimeCloudMap: string;
    let minimumCloudCover: number;
    let updateRate: number;
    let timeRatio: number;
    let seasonRatio: number;
    let contrailTemperatureThreshold: number;
    let contrailAltitude: number;
    let atmosphericDisturbance: number;
    let atmosphericDisturbanceScale: number;
    let defaults: {
        cloudCover: number;
        ceiling: number;
        cloudCoverThickness: number;
        fogDensity: number;
        fogCeiling: number;
        fogBottom: number;
        precipitationType: "none" | "snow" | "rain";
        precipitationAmount: number;
        thunderstorm: number;
        visibility: number;
        windDirection: number;
        windSpeedMS: number;
        windGustMS: number;
        windLayerHeight: number;
        windLayerNb: number;
        turbulences: number;
        thermals: number;
        airPressureSL: number;
        airTemperatureSL: number;
    };
    let definition: typeof defaults & {
        fog: number;
        backgroundFogDensity: number;
        coverHalfThickness: number;
    };
    let definitionBounds: {
        cloudCover: number[];
        ceiling: number[];
        fogDensity: number[];
        precipitationAmount: number[];
        thunderstorm: number[];
        windDirection: number[];
        windSpeedMS: number[];
        windGustMS: number[];
        turbulences: number[];
        thermals: number[];
    };
    let currentWindVector: number[];
    let currentWindVectorWC: number[];
    let currentWindVectorLla: number[];
    let currentWindDirection: number;
    let currentWindSpeed: number;
    let currentWindSpeedMs: number;
    let activeWindLayer: number;
    let METARCloudCover: Record<string, number>;
    let animationRate: number;
    let animate: boolean;
    let thermalsFollowSun: boolean;
    let thermals: {
        currentVector: number[];
        minradius: number;
        maxradius: number;
        minspeed: number;
        maxspeed: number;
        invertionRange: number;
    };
    let sunOcclusion: { value: number };
    let belowCloudsBrightness: number;
    let roundedLatitude: number;
    let manualQuality: number;
    let manualSeason: number;
    let manualTimeOfDay: number;
    let manualDefinition: {
        cloudCover: number;
        ceiling: number;
        fogDensity: number;
        fogBottom: number;
        fogCeiling: number;
        precipitationAmount: number;
        precipitationType: "snow" | "rain" | "none";
        thunderstorm: number;
        visibility: number;
        windDirection: number;
        windSpeedMS: number;
        windGustMS: number;
        windLayerHeight: number;
        windLayerNb: number;
        turbulences: number;
        thermals: number;
        airTemperatureSL: number;
        timestamp: number;
    };
    let localTime: number;
    let localSeason: number;
    let windLayers: Wind[];
    let isSnowable: boolean;
    let windActive: boolean;
    let interval: number;
    let manualWeatherUIContainer: JQuery;

    function init(e?: number[]): void;
    function reset(e?: number[]): void;
    function refresh(e?: number[]): void;
    function adaptMETAR(e: unknown): unknown;
    function METARThermalPotential(e: unknown, t: string): number;
    function sanitizedDefinition(e: typeof defaults | Record<string, unknown>): typeof defaults | Record<string, unknown>;
    function setManual(): void;
    function manualClimate(e: number, t: number, a: number, o: unknown): unknown;
    function generateDefinition(e?: number[] | null, t?: boolean): typeof manualDefinition;
    function setAdvanced(): void;
    function set(e?: typeof defaults | Record<string, unknown>, t?: boolean): void;
    function update(e: number[]): void;
    function setWindIndicatorVisibility(e: boolean): void;
    function setDateAndTime(e?: number[] | null): void;
    function getLocalTurbulence(e: number[]): number[];
    function setThermals(e: number[]): void;
    function getLocalThermal(e: number[], t?: number): number[];
    function getThermalColumn(e: number, t: number, a: number, o: unknown): unknown;
    function getThermalStrength(): number;
    function getSunOcclusion(e: unknown): number;
    function initWind(e: number, t: number): void;
    function windOff(): void;

    class Wind {
        constructor(e: number, t: number, a: number, o: number);
        mainDirection: number;
        speedKnots: number;
        speedMs: number;
        vector: number[];
        vectorMs: number[];
        vectorCross: number[];
        floor: number;
        ceiling: number;
        direction: number;
        speed: number;
        vectorWC: number[];
        randomize(): void;
        computeAndSet(e?: number[] | null): void;
        computeTerrainLift(e?: number[] | null): number[] & { origin: number[] };
    }

    namespace clouds {
        let NOISE_SIZE: number;
        let SCALE: number;
        let HEAP_FREQ: number;
        let TOWER_MAX_TOP: number;
        let TOWER_CEILING_KNEE: number;
        let TOWER_VERTICAL: number;
        let windOffset: number;
        let r: Float32Array | null;
        let g: Float32Array | null;
        function init(): void;
        function smoothstep(e: number, t: number, a: number): number;
        function noise(e: number, t: number, a: number): number;
        function sample(e: number[], t?: number): number[];
    }

    namespace atmosphere {
        let airTempAtAltitude: number;
        let airTempAtAltitudeKelvin: number;
        let airPressureAtAltitude: number;
        let airDensityAtAltitude: number;
        function init(): void;
        function update(e?: number | null): void;
        function computeAirPressureAtAltitude(altitude: number): number;
    }
}

namespace instruments {
    let stackPosition: { x: number, y: number };
    let margins: number[];
    let defaultMargin: number;
    let visible: boolean;
    let list: Record<string, Indicator>;
    let groups: Record<string, Record<string, Indicator>>;
    let containers: Record<string, HTMLElement>;
    let definitions: Record<string, InstrumentDef>;
    let rendererInstancesByName: Record<string, Renderer>;
    let manipulators: Record<string, Function>;
    let externalWindow: Window | null | undefined;
    let closedExternalWindow: boolean | undefined;
    let php: boolean | undefined;

    function init(e?: unknown): void;
    function reset(): void;
    function toggle(): void;
    function add(e: Indicator, t: string): void;
    function hide(e?: string): void;
    function show(e?: string): void;
    function setOpacity(e: number): void;
    function rescale(): void;
    function update(e?: boolean): void;
    function updateCockpitPositions(): void;
    function updateScreenPositions(): void;
    function openExternalWindow(t?: unknown, a?: unknown): Window | null;
    function closeExternalWindow(): void;

    class Renderer {
        constructor(e: InstrumentDef);
        definition: InstrumentDef;
        canvasAPI: geofs.api.Canvas;
        images: Record<string, HTMLImageElement>;
        reuseExistingRenderer?: Renderer;
        loadImages(): void;
        update(e: number, t?: number): void;
        destroy(): void;
        drawGrads(e: CanvasRenderingContext2D, t: CanvasRenderingContext2D): void;
    }
}

namespace multiplayer {
    let nbUsers: number;
    let users: Record<string, User>;
    let visibleUsers: Record<string, User>;
    let minUpdateDelay: number;
    let mapUpdatePeriod: number;
    let mapInterval: number;
    let myId: string | null;
    let chatMessage: string;
    let chatMessageId: number;
    let on: boolean;
    let started: boolean;
    let avgPing: number;
    let minPing: number;
    let serverTimeOffset: number | null;
    let callsignPlacemarkAltitude: number;
    let captainIconUrl: string;
    let premiumIconUrl: string;
    let iconOptions: Record<string, unknown>;
    let labelOptions: Record<string, unknown>;
    let labelVisibilityRange: number;
    let nearVisibilityRange: number;
    let farVisibilityRange: number;
    let lowVisibilityRange: number;
    let numberOfLOD: number;
    let contrailEmitters: unknown;
    let glb: string;
    let gltf: string;
    let hearbeatLife: number;
    let hearbeatTimeout: number;
    let trafficHalfLife: number;
    let trafficHeartBeatPeriod: number;
    let trafficLife: number;
    let userHalfLife: number;
    let userHeartBeatPeriod: number;
    let userLife: number;
    let lastJoinedCoordinates: number[] | null;
    let lastRequest: unknown;
    let lastRequestTime: number;
    let lastResponse: unknown;
    let nextUpdateTime: number;
    let errorCallback: unknown;
    let updateCallback: unknown;
    let updateFunctions: unknown;

    function init(): void;
    function stop(): void;
    function start(): void;
    function startUpdates(): void;
    function stopUpdates(e?: boolean): void;
    function getServerTime(): number;
    function getUser(e: string): User;
    function updateUsers(e: User[]): void;
    function startMapUpdate(): void;
    function update(e: number): void;
    function sendUpdate(): void;
    function blockUser(e: string): void;
    function banUser(e: string): void;
    function loadModels(e: string): Cesium.Model[];
    function setNbUsers(e: number): void;
    function setChatMessage(e: string): void;

    namespace flightSharing {
        let status: string | null;
        let peer: User | null;
        let willpeer: User | null;
        let waspeer: User | null;
        let control: boolean;
        let host: boolean;
        let timeout: number;
        let requestTimeout: number;
        function init(): void;
        function request(e: User): void;
        function incoming(e: User): void;
        function accept(e: User): void;
        function accepted(e: User): void;
        function peerUpdate(e: User, t?: unknown): void;
        function swapControl(e?: boolean): void;
        function refuse(e: User): void;
        function stop(): void;
    }

    class User {
        constructor(e: unknown);
        id: string;
        acid: string;
        callsign: string;
        aircraft: string | null;
        aircraftName: string | null;
        lod: number | null;
        lastUpdate: number;
        model: Cesium.Model | null;
        visibleGear: boolean;
        referencePoint: number[];
        currentServerTime: number;
        isTraffic: boolean;
        updated: boolean;
        isPeer: boolean;
        currentLivery: string | null;
        label: Cesium.LabelCollection | null;
        icon: geofs.api.billboard | null;
        heartBeat(): void;
        update(e: number, t?: boolean): void;
        getLOD(e: number): number;
        updateAircraft(e: unknown): void;
        updateContrails(): void;
        updateModel(e: unknown): void;
        addCallsign(e: string, t: string): void;
        removeCallsign(): void;
        removeFromWorld(): void;
        removeModels(): void;
        remove(): void;
        getCoordinates(): number[];
        isOnGround(): boolean;
    }
}

namespace ui {
    let playerMarkers: Record<string, geofs.api.map.marker>;
    let mouseUpHandlers: Function[];
    let isFullscreen: boolean;
    let $viewport: JQuery;
    function init(): void;
    function expandLeft(e?: string): void;
    function collapseLeft(e?: unknown): void;
    function notify(e: string, t?: number): void;
    function toggleFullscreen(): void;
    function applyPreferences(): void;
    function showManipulatorCursor(): void;
    function hideManipulatorCursor(): void;
    function openMap(e?: string): void;
    function closeMap(): void;
    function clearPlayerList(): void;
    function initPlayerList(): void;
    function runMouseUpHandlers(e?: Event): void;

    class Text {
        constructor(e: string, t?: HTMLElement);
        show(): void;
        hide(): void;
        setText(e: string): void;
        destroy(): void;
    }

    namespace userDialog {
        function init(): void;
        function open(e: HTMLElement): void;
        function close(): void;
    }

    namespace vr {
        function init(): void;
        function toggle(): void;
    }
    function showCrashNotification(): void;
    function hideCrashNotification(): void;
    function toggleButton(selector: string, state: boolean): void;
    function addMouseUpHandler(handler: Function): void;

    namespace panel {
        function init(): void;
        function toggle(selector: string, a?: boolean): void;
        function toggleItem(e: HTMLElement, t?: boolean): void;
        function expendItem(e: HTMLElement, t?: boolean): void;
        function show(selector: string): void;
        function hide(selector?: string, a?: boolean): boolean;
    }

    namespace hud {
        function autopilotIndicator(): void;
    }

    namespace notification {
        function show(msg: string): void;
        function showOnce(msg: string, key?: string): void;
    }

    namespace chat {
        let maxNumberMessages: number;
        let $container: HTMLElement;
        function init(): void;
        function showInput(): void;
        function hideInput(e?: boolean): void;
        function visibility(): void;
        function publish(msg: string): void;
        function removeUserMessages(userId: string): void;
    }
}

namespace audio {
    let on: boolean;
    let maxFilterFreq: number;
    let sounds: Record<string, unknown>;
    let soundplayer: unknown;

    function init(e: number[]): void;
    function addSounds(soundsArray: unknown[]): void;
    function update(): void;
    function toggleMute(): void;
    function stop(): void;
    function mute(): void;
    function unmute(): void;
    function playStartup(e?: unknown): void;
    function playShutdown(e?: unknown): void;
    function playSound(soundId: string, loop?: boolean, onEnded?: Function, onStarted?: Function): void;
    function playSoundLoop(e: string, t?: boolean, onEnded?: Function, onStarted?: Function): void;
    function stopSoundLoop(e: string): void;
    function destroySound(soundId: string): void;
    function destroy(): void;

    namespace impl {
        namespace webAudio {
            let context: AudioContext;
            let decodingStack: Function[];
            function createPlayer(): unknown;
            function stackDecoding(e: Function): void;
            function setupSoundNodes(e: unknown): void;
            function loadSound(e: string, t?: Function): void;
            function playSound(e: string, t?: boolean, a?: Function): void;
            function startSound(e: string, t?: boolean, a?: Function): void;
            function stopSound(e: string): void;
            function setVolume(e: string, t: number): void;
            function setRate(e: string, t: number): void;
            function setFilter(e: string, t?: number, a?: number, o?: number): void;
            function setHPFilter(e: string, t?: number, a?: number): void;
            function unsetFilter(e: string): void;
            function destroySound(e: string): void;
            function destroyPlayer(): void;
            function setMasterVolume(): void;
        }
        namespace html5 {
            let player: HTMLAudioElement;
            function createPlayer(): HTMLAudioElement;
            function loadMP3(e: string, t: string, a?: boolean): unknown;
            function playFile(e: string, t?: boolean, a?: Function): unknown;
            function playSequence(e: string[], t?: number): unknown;
            function playSound(e: string): void;
            function stopSound(e: string): void;
            function setVolume(e: string, t: number): void;
            function setRate(e: string, t: number): void;
            function destroyPlayer(): void;
            function setMasterVolume(): void;
        }
    }
}

// GeoFS extends the bundled Leaflet (global `L`, provided by @types/leaflet)
// with a custom canvas marker and a tile-layer fallback constructor. These
// additions are declared here as a namespace merge on top of Leaflet's `L`.
namespace L {
    /** GeoFS canvas-based marker; returns a Leaflet Marker. */
    function canvasMarker(latlng: L.LatLngExpression, options?: L.MarkerOptions): L.Marker;

    namespace tileLayer {
        /** GeoFS fallback tile layer; returns a Leaflet TileLayer. */
        function fallback(url: string, options?: L.TileLayerOptions): L.TileLayer;
    }
}

}

export {};
