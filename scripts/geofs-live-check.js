/*! GeoFS Live Check - real-GeoFS verification harness for geofs-experimental-fi.
 *
 * Runs INSIDE the real GeoFS page (https://www.geo-fs.com/geofs.php?v=3.9 or
 * https://beta.geo-fs.com/geofs.php?v=4). It really connects to the running
 * simulator, downloads real datasets (navaids, runways, fixes, aircraft list),
 * detects dummy/broken aircraft records, exercises the live API functions and
 * audits every declared API name against the runtime objects.
 *
 * Usage (browser console or Tampermonkey on geo-fs.com):
 *   1. Paste this file into the console while GeoFS is running, or add it as a
 *      userscript. It auto-runs on geo-fs.com hosts.
 *   2. Read the on-page panel, or run:
 *        GeoFSLiveCheck.run()              // full run
 *        GeoFSLiveCheck.run({ sample: 0 }) // audit every listed aircraft
 *        GeoFSLiveCheck.download()         // save the JSON report
 *        GeoFSLiveCheck.captureFrame()     // grab a game + EFI test frame (PNG)
 *        window.__GEOFS_LIVE_REPORT__      // machine readable report
 *
 * Pure helpers (diffSurface, classifyAircraftRecord, validators) are exported
 * for unit tests via scripts/geofs-live-check.test.mjs.
 */
(function (global, factory) {
  "use strict";
  var api = factory();
  global.GeoFSLiveCheck = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  var autoRun =
    global.GEOFS_LIVE_CHECK_AUTORUN !== false &&
    global.document &&
    global.location &&
    /(^|\.)geo-fs\.com$/i.test(global.location.hostname || "");
  if (autoRun) {
    var start = function () {
      api.run().catch(function (e) {
        console.error("[GeoFSLiveCheck] run failed", e);
      });
    };
    if (global.document.readyState === "complete") start();
    else global.addEventListener("load", start);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // API_SURFACE_JSON_START
  const API_SURFACE = {"$comment":"Generated from src/types/geofs.d.ts by scripts/gen-api-surface.mjs. Do not edit by hand.","generatedFrom":"src/types/geofs.d.ts","scopes":{"":["AIR_DENSITY_SL","AIR_PRESSURE_SL","AIR_TEMP_SL","AXIS_TO_INDEX","AXIS_TO_VECTOR","CoordinateNumber","Coordinates","DEFAULT_AIRFOIL_ASPECT_RATIO","DEGREES_TO_RAD","DRAG_CONSTANT","EARTH_CIRCUMFERENCE","EPSILON","FEET_TO_METERS","FOV","GAS_CONSTANT","GLIDE_SLOPE","GM_RL","GRAVITY","HALF_PI","IDEAL_GAS_CONSTANT","Indicator","KELVIN_OFFSET","KMH_TO_KNOTS","KMH_TO_MS","KNOTS_TO_MS","L","LONGITUDE_TO_HOURS","M3","M33","M4","MERIDIONAL_RADIUS","METERS_TO_FEET","METERS_TO_LOCAL_LAT","METERS_TO_NM","MIN_DRAG_COEF","MOLAR_MASS_DRY_AIR","MS_TO_FEETMINUTE","MS_TO_KNOTS","ONE_MINUS_EPSILON","ONE_OVER_PI","ONE_OVER_TWO_PI","Object3D","Overlay","PI","PID","PLANFORM_EFFICIENCY_FACTOR","RAD_TO_DEGREES","S2","SHADOWS_ALL","SHADOWS_CAST","SHADOWS_NONE","SHADOWS_RECEIVE","SIX_STEP_WARNING","SMOOTHING_FACTOR","SMOOTH_BUFFER","SPEED_OF_SOUND","STANDARD_GLIDE_ANGLE","TEMPERATURE_LAPSE_RATE","TOTAL_DRAG_CONSTANT","TWO_PI","V2","V3","VIEWPORT_REFERENCE_HEIGHT","VIEWPORT_REFERENCE_WIDTH","Validator","WATER_DENSITY","YUPAxis","ZUPAxis","absMin","audio","boundHours24","clamp","clone","controls","exponentialSmoothing","fireBasicEvent","fixAngle","fixAngle360","fixAngles","fixAngles360","flight","geoDecodeLocation","geofs","geofsShaders","getBuildingCollision","getURLParameters","incrementToStop","instruments","invE","ll2xy","lla2xyz","lookAt","multiplayer","rigidBody","snapToUnit","span","ui","weather","xy2ll","xyz2lla"],"L":["Polyline","canvasMarker","tileLayer"],"L.Polyline":["Arc","Plotter","plotter"],"L.tileLayer":["fallback"],"M3":["add","dup","identity","scale","snapToUnit","sub","toM33"],"M33":["ZupToYup","add","dup","fromColumnMajorArray","fromRowMajorArray","getOrientation","identity","makeOrthonormalFrame","multiply","multiplyV","nearlyEqual","rotate","rotationParentFrameX","rotationParentFrameY","rotationParentFrameZ","rotationX","rotationXYZ","rotationY","rotationZ","scaled","setFromEuler","toArray","toEuler","toM4","toMatrix","toRowMajorArray","toString","toYup","transform","transformByTranspose","transpose"],"M4":["fromColumnMajorArray","fromRowMajorArray"],"S2":["add","identity","mult","scale"],"V2":["add","div","fastLengthApprox","length","parseInt","round","scale","sub"],"V3":["abs","add","addAngles","bisect","clamp","cross","dot","dup","exponentialSmoothing","isValid","length","mult","nearlyEqual","normalize","rotate","scale","span","sqrt","sub","toDegrees","toRadians","toString"],"audio":["addSounds","destroy","destroySound","impl","init","maxFilterFreq","mute","on","playShutdown","playSound","playSoundLoop","playStartup","soundplayer","sounds","stop","stopSoundLoop","toggleMute","unmute","update"],"audio.impl":["html5","webAudio"],"audio.impl.html5":["createPlayer","destroyPlayer","loadMP3","playFile","playSequence","playSound","player","setMasterVolume","setRate","setVolume","stopSound"],"audio.impl.webAudio":["context","createPlayer","decodingStack","destroyPlayer","destroySound","loadSound","playSound","setFilter","setHPFilter","setMasterVolume","setRate","setVolume","setupSoundNodes","stackDecoding","startSound","stopSound","unsetFilter"],"controls":["DIRAdjust","QNHAdjust","accessories","addNodeClickHandler","airbrakes","airbrakesPositionTarget","altKeyPressed","animatePart","applyManipulator","axisSetters","brakes","carbHeat","carburatorHeat","clearNodeClickHandlers","controlKeyPressed","copilot","elevatorTrim","elevatorTrimMax","elevatorTrimMin","elevatorTrimStep","engine","exponential","flaps","flapsPositionTarget","gear","init","initViewportDimensions","joystick","keyDown","keyUp","keyboard","lastFlapsPositionTarget","lowerThrottleReverse","magneto","magnetoLeft","magnetoRight","manipulator","manipulatorSetters","manipulators","master","master1","master2","master3","master4","masterLeft","masterRight","mixYawRoll","mixture","mixtureLeft","mixtureRight","mode","mouse","mouseDownHandler","mouseOnHold","multiplier","nodeClickHandlers","optionalAnimatedPart","orientation","parkingBrake","pitch","propPitch","propPitchLeft","propPitchRight","rawPitch","rawYaw","recenter","releaseManipulator","removeNodeClickHandler","reset","resetWithAircraftDefinition","reverse","reverse1","reverse2","reverse3","reverse4","reverseLeft","reverseRight","roll","runNodeClickHandlers","setEngineThrottles","setMode","setPartAnimationDelta","setters","shiftKeyPressed","states","steerWithRoll","steering","throttle","throttle1","throttle2","throttle3","throttle4","throttleAsReverse","throttleIncrement","throttleLeft","throttleRight","touch","trimDown","trimUp","update","updateJoystick","updateKeyboard","updateManipulator","updateMouse","updateOrientation","updateTouch","wheelManipulator","wipers","wipersSpeed","yaw"],"controls.copilot":["command","destroy","init","initialized","lastReading","noComprendo","speak","speechCallback","spokenAltitude","spokenHeading","spokenIAS","update"],"controls.joystick":["addButtonListener","api","axes","buttonHandlers","buttons","calibrating","calibratingTime","calibrationDurationSeconds","calibrationInterval","calibrationStatus","checkButton","configure","deadZoneDown","deadZoneUp","getAxisValue","init","oldButtonsValue","poll","ready","resetCalibration","startCalibration","sticks","sticksNumber","stopCalibration"],"controls.orientation":["available","centers","eventListenerSet","fixPitch","generalMultiplier","getHtr","getNormalizedAxis","iOSpermissionRequested","init","isAvailable","recenter","requestIOSPermission","setScreenOrientation","values","yaw"],"flight":["arrestingHookDiscardLength","arrestingHookDiscardVelocity","currentAltitudeTestContext","elevationAtPreviousLocation","interpolator","minPenetrationThreshold","pastAltitudeTestContext","recorder","reset","setAnimationValues","sharing","skipCollisionResponse","terrainElevationManagement","tick"],"flight.interpolator":["computeDeltaRecord","increment","setAircraft"],"flight.recorder":["clear","clearPath","currentStep","deltaRecord","download","drawPath","enterPlayback","exitPlayback","export","import","init","lastDrawnLla","lastRecordTime","liveRecord","makeRecord","mapPath","maxLength","pathColors","pathDrawDistanceThreshold","pausePlayback","paused","play","playing","rate","record","setPathDrawState","setRecorderDuration","setStep","setTapeLength","startPlayback","tape","unpausePlayback","upload"],"flight.sharing":["deltaRecord","lastRecord","liveRecord","now","on","peerUpdate","reset","start","stop","targetDT","update"],"geofs":["ATC","ATCAudio","COMFrequencies","PBRshadersOn","PRODUCTION","WGS84Coord2tile","WGS84TileSize","XRFov","XRSession","absolutePause","addResizeHandler","aircraft","aircraftList","airportServer","airports","ajax","alarms","androidViewerOptions","animation","api","armSplashTimeout","autoStart","autopilot","buildingServer","buildingServerExtension","buildingTileset","buildings","camera","cancelPreferencesPanel","canvas","cautiousWithTerrain","clearSavedFlight","configuration","coord2CenterTile","coord2tile","coord2tileGrid","coord2tileQuad","currentVisibility","debug","debugOn","destroyPreferencePanel","disableShadows","doPause","domain","enableShadows","flightPlan","flyTo","flyToCamera","forceMobileMode","forcePreferenceResetOnVersionChange","frameCallback","frameCallbackStack","frameNumber","fromHeadingPitchRoll","fx","getAltitudeAtPointFromCollisionResult","getLatLonMatrixcoord","getLink","getNormalFromCollision","getViewportDimentions","groundClosureSpeed","groundElevation","groundIsWater","handleResize","headingPitchRollScaleToFixedFrame","hideSplash","hideSplashWhenReady","includes","init","initLoggedInUser","initPreferences","initialCoordinates","initialRunways","initializePreferencesPanel","ionkey","iosViewerOptions","isApp","isMobileDevice","isNight","isPaused","isPreferencePanelOpen","isSnow","isSnowy","keepAliveInterval","killCache","lastFlight","lastFlightCoordinates","lastFlightDefault","lastTime","localStorage","localUrl","lookAroundValue","lookUpDownValue","mainAirportList","manualStart","map","mobile","nav","objects","oldRelativeAltitude","overlayClassToOpacityMap","pause","pauseLevel","perlin","platform","populateAxesAssignments","populateButtonAssignments","populateCopilotVoices","populateKeyAssignments","preferenceInitialized","preferences","preferencesDebugInfo","preferencesDefault","preferencesKeycodeLookup","preferencesStartFeedback","preferencesStopFeedback","preferencesTestJoystick","preferencesTestOrientation","preferredCompositor","probbingTimeout","probeTerrain","radio","readPreferences","relativeAltitude","removeResizeHandler","renderLoop","resetFlight","resetPreferences","resizeHandlers","resizeHandlersIndex","resizeTimeout","retroOn","runways","runwaysLights","saveFlight","savePreferences","season","selectDropdown","setInputHandlers","setPreferenceFromInput","setPreferenceValues","shadow","shadowsDisabled","showSplash","simple3DTileProvider","simpleShadowOn","skipResetConfirmation","speech","splashReadyListener","splashTimeout","splashVisible","srtmServer","start","terrainProbbingDone","terrainProbingDuration","tile2Grid","tile2coord","tileManager","tips","togglePause","treeServerExtension","treeTileset","trees","undoPause","unload","url","useSimpleShadow","userPause","userRecord","utils","version","viewport","viewportDimensions","viewportHeight","viewportWidth","visibilityCycle","vrOn","waterDepth","waterIsSea","waveHeight","waveVerticalSpeed","withinCollisionRange"],"geofs.ATC":["LEVEL","LEVELS","ac","arrivedKey","atis","atisKey","atisOnly","autoStart","budgetLeft","buildMessage","busyUntil","callsignSpeech","canTalk","cat","categories","checkTerrain","checkTerrainClearance","compose","dataProvider","debug","defaultProvider","enabled","f","fAlt","fCallsign","fFrequency","fHeading","fRunway","fSpeed","fWind","frequencyData","getSpeechInventory","init","initialized","lastMessage","lastOnLevel","lastSpokeAt","lastTick","level","loadRunwayDatabase","maxIas","messageLevels","minimumAltitude","newFlight","normalize","now","onRelocate","pauseWatch","paused","plan","planKey","preferenceDefaults","prefetchTerrain","prefs","queue","reset","resumeMessage","routineGapMS","sampleHeight","savePreference","sayAgain","send","setDataProvider","setEnabled","setLevel","setupPreferences","start","statusItems","stop","surfaceWind","terrainAt","terrainBusy","terrainCells","terrainDeferred","terrainMissing","terrainQueue","terrainSampler","tick","tickMS","toggle","traffic","ui","update","wind"],"geofs.ATC.ui":["createView","ensureStyles","init","initMap","injectPreferences","levelLabel","mapList","maxSubtitles","message","setEnabled","showMapPanel","showSubtitle","status","subtitle","subtitleMS","syncPreferences","views"],"geofs.ATCAudio":["clipGap","context","current","install","loadClip","outputVolume","pauseGap","playClips","radioEffect","sources","speak","stop","timer","token","willPlay"],"geofs.aircraft":["Aircraft","_default","defaultDefinition","engine","instance"],"geofs.aircraft.engine":["getThrustFromPropeller","init","turnOff","turnOn","update"],"geofs.airports":["init","qualityLevels","taxiwayDefaultWidth","taxiwayLightBillboardOptions","taxiwayLightElevation","update"],"geofs.ajax":["post"],"geofs.alarms":["VSDownThreshold","apDisconnectHandler","channels","configure","defaults","definitions","destroy","flyToHandler","init","lastArmedCallout","playAlarms","setChannelSound","soundPlaying","stopAlarms","update"],"geofs.animation":["filter","getRampRatio","getRampValue","getValue","resetValues","setValue","values"],"geofs.api":["ALTITUDE_RELATIVE","CLAMP_TO_GROUND","Canvas","FlatRunwayTerrainProvider","Model","RELATIVE_TO_TERRAIN","adaptativeRenderingQuality","addFrameCallback","addLabel","addModelInstance","addModelToWorld","advancedRenderingQuality","analytics","applyAtmosphereColorModifiers","applyFOVToTilesets","applyImageryColorModifiers","billboard","billboards","buildingModels","cachedImageryProviders","camera","canvasCompositorLayer","changeModelTexture","color","commitInstanceCollection","compositors","configureInsideView","configureOutsideView","cssCompositorLayer","currentSunOcclusion","dataProvider","debug","destroyInstanceCollection","destroyModel","destroyShader","destroyWorld","doRetro","enhanceColors","experimentalPBR","fovSSEExponent","fovSSEFactor","frameCallbackWrapper","generateShader","generateUniforms","getCameraLla","getDistanceFromScreenCoords","getFOV","getFOVSSEFactor","getFastTerrainElevation","getGroundAltitude","getGroundNormal","getGuarantiedGroundAltitude","getHeading","getLlaFromScreencoordDepth","getModelFromScreenCoords","getModelNode","getModelTexture","getModelTextureReference","getNodeNameFromScreenCoords","getNodeOriginalMatrix","getNodePosition","getNodeRotation","getPlatform","getPositionFromScreenCoords","getScreenCoordFromLla","getShaderTextureList","getTilt","googleTileset","groundTexture","gts","halfADayInSeconds","hasOrientation","hasTouch","hdOn","hideSun","imageryProviderName","initAndGetCamera","initWorld","initializeUniforms","instanceCollections","isWebXRAvailable","labels","legacyFog","loadModel","makeLabelTextSafe","map","mapMaxZoom","mapTooltipOptions","march2019theTwentyFirst","maximumUpsamplingResolution","modelInstances","models","nativeMouseHandling","notify","overlayBaseZIndex","postMessage","precisionTime","removeAtmosphereColorModifier","removeFrameCallback","removeImageryColorModifier","removeLabel","removeModelFromWorld","renderingQuality","renderingSettings","reverserGeocode","setAtmosphereColorModifier","setBuildings","setCameraLookAt","setCameraPositionAndOrientation","setClock","setDataProvider","setDebugImageryProvider","setDynamicLighting","setEmissiveFactor","setFOV","setGT","setGlobeLighting","setGoogleTiles","setHD","setImageryBrightness","setImageryColorModifier","setImageryContrast","setImageryGamma","setImageryHue","setImageryProvider","setImagerySaturation","setLabelPosition","setModelColor","setModelElevation","setModelOpacity","setModelPositionOrientationAndScale","setModelRotationPosition","setModelTextureFromCanvas","setModelVisibility","setNodeRotationTranslationScale","setNodeScale","setNodeVisibility","setOutsideShadowDistance","setPBRshaders","setSceneLight","setShaderTexture","setShadowDarkness","setTerrainProvider","setTimeAndDate","setVegetation","setWaterEffect","shadowDarkness","showSun","takeCanvasScreenShot","terrainProviderName","testIfMobileDevice","toggleModelShadow","toggleVr","toolTipPositioning","triggerExplicitRendering","updateGT","updateGoogleTiles","updateLabelText","updateLegacyFog","useNativeAtmosphere","useNativeShadows","viewer","waterDetection","waterMask","wireSSRUniforms","xyz2lla"],"geofs.api.analytics":["event","init"],"geofs.api.color":["bytesToHex","compareRGBBytes","mix","mixArray","pixelToHex"],"geofs.api.compositors":["canvas","css"],"geofs.api.compositors.canvas":["new"],"geofs.api.compositors.css":["new"],"geofs.api.map":["_holder","_map","addImageLayer","addLayer","addLayeredMarker","clearPath","closeAllPopups","closeGenericPopup","createGreatCirclePath","createPath","defaultLayer","defaultMarker","flightPathOn","genericPopupIsOpenForIOS","getCenterLla","getCoordsFromMouseEvent","getIcon","getPixelSize","getVisibleTiles","hideTile","icons","init","isGenericPopupOpen","llaToPixel","marker","markerByMinZoom","markerLayers","openGenericPopup","path","removeImageLayer","setTooltipVisibility","showTile","updateMap","updateMarkerLayers","updateMarkerVisibility"],"geofs.api.waterDetection":["backgroundColour","blur","canvasAPI","create","depthOffset","depthSlope","destroy","getWaterDepth","initialized","lastDepth","lastTileURL","pixelGeographicSize","reset","tileOrigin","tileSize","zoomLevel"],"geofs.autopilot":["PIDs","UI","VNAV","currentNAVUnit","defaults","definition","init","mode","on","resetPIDs","setAltitude","setCourse","setMode","setSpeed","setSpeedMode","setVerticalSpeed","speedMode","targetVerticalSpeed","toggle","turnOff","turnOn","update","values"],"geofs.autopilot.UI":["init","update"],"geofs.buildings":["GLSLReflection","addBuilding3DTiles","buildingsShader","destroy","getScreenSpaceError","init","loadId","makeTextureURL","maxLevels","qualityLevels","screenSpaceErrorLevels","simple3DTileProvider","tileset","update","updateQuality","updateScreenSpaceError","updateTextures"],"geofs.camera":["FOVIncrement","FOVSmallIncrement","animations","avoidGround","cam","currentDefinition","currentFOV","currentMode","currentModeName","currentView","cycle","decreaseFOV","defaultFOV","definitions","dotAircraftForward","getFlytToCoordinates","groundAltitude","hasMoved","htr","increaseFOV","init","isHandlingMouseRotation","lla","lookAround","maxFOV","minFOV","modes","motionRange","openSlave","openSlaveWindow","radianRoll","reset","rotate","rotationRange","saveOffset","saveRotation","set","setFOV","setGroundAltitude","setOffsets","setPosition","setRotation","setToNeutral","stationModes","translate","update","updateSlaveData","worldPosition"],"geofs.configuration":["applyConfiguration","current","defaults","google"],"geofs.debug":["afterWorldInit","alert","atmosphereResolution","atmosphereSize","debugger","drawAtmosphere","error","fps","init","loadAxis","loadProbe","log","logStack","logStackMaxLength","placeAxis","placeProbe","placingObjectId","stackLog","throw","toggleDebug","turnOff","turnOn","update","watch"],"geofs.flightPlan":["DMEMargin","activeLegColor","addFixAsWaypoint","addNavaidAsWaypoint","clear","close","closeWaypointDropdown","copy","createWaypointHTML","deleteWaypoint","departure","destination","download","export","generateWaypointDropdown","gotoWaypoint","import","importSimBrief","init","isInitialized","isOpen","legColor","mapPath","moveWaypoint","open","paste","refreshWaypoints","searchWaypoint","selectWaypoint","setFixDistance","setWaypointAltitude","setWaypointSpeed","toggle","totalDistance","totalTime","trackedWaypoint","update","upload","waypointArray"],"geofs.fx":["Cloud","CloudCover","Particle","ParticleEmitter","atmosphere","cloudManager","dayNightManager","globe","globeLoaded","light","maxParticlePerFrame","maxTimeSinceLastParticleEmission","particleEmitters","particles","precipitation","precisionTime","setParticlesColor","texture2url","wake","water"],"geofs.fx.atmosphere":["addPostProcessingStage","atmosphereThickness","brightness","cloudLayerPosition","color","create","dayColor","destroy","nightColor","planetRadius","planetRadiusOffset","postProcessingStageSet","realPlanetRadius","reset","setConditions","setFogColor","setFogDensity","setVolumetricFog","update"],"geofs.fx.cloudManager":["cloudCoverToCloudNumber","clouds","currentID","destroy","destroyAllClouds","destroyLastCloud","fullCover","init","instance","maxNumberOfClouds","numberOfClouds","setCeiling","setCloudColors","setCloudCover","setCloudsBrightness","setNumberOfClouds","spawnClouds","triggerUpdate","update"],"geofs.fx.dayNightManager":["init","sunColor","update"],"geofs.fx.globe":["cityLights","create","dayAzimutColors","dayHorizonColors","destroy","loadWaterTexture","material","postProcessingStage","quality","setColours","setConditions","timeRatio","update","waterFX","waterSSR"],"geofs.fx.precipitation":["amount","apiModel","create","customShader","destroy","hide","init","model","motionOffset","show","speed","type","update","visible"],"geofs.fx.wake":["create","destroy","emitter","update"],"geofs.fx.water":["create","destroy","getWaveHeight","material","postProcessingStage","setColours","setConditions","update"],"geofs.map":["ATCMode","addNavaidMarker","addPlayerMarker","addRunwayMarker","closeExternalWindow","cloudLayerUpdatePeriod","deletePlayerMarker","dontMove","dontMoveTimeout","dontMoveTimeoutValue","exportMap","exported","externalWindow","getLocationPopupContent","hideWeather","icons","init","lastMapUpdate","mapActive","mapClickHandler","mapUpdateInterval","minimumPanRatio","moveTo","navaidMarkerPopup","navaidsLayer","openExternalWindow","ownerDocument","planeMarker","reImportMap","resize","runwayMarkerPopup","runwayMarkerRadius","setMapSize","setMouseClickBehavior","setTooltipVisibility","showWeather","standalone","startMap","stopMap","stopMovingMap","toggleATCMode","tooltipVisibility","updateMap","updatePlaneMarker","updatePlayerMarker","weatherOverlay"],"geofs.mobile":["configuration","configure","init","on","setMobileMode","turnOff","turnOn"],"geofs.nav":["ADFManCourse","FixesLoaded","HDG","addGPSFIX","addNavaid","addWaypoint","allRunways","clear","computeBearingToNavaid","currentNAVUnit","currentNAVUnitName","fixes","fixesLoaded","frequencies","generateGPSFIXNavaid","getNavaid","init","isNavaidInRange","loadFixes","loadNavaidsAndRunways","navaids","navaidsAndRunwaysLoaded","navaidsICAOMap","removeNavaid","selectNavaid","setADFManCourse","setHDG","setNAVMode","setNavaid","setOBS","setUnitAnimationValue","types","units","update","updateUnit"],"geofs.objects":["areCollidableObjectAtLocation","collidableInterval","collidableObject","collidableObjectList","currentTileCoords","destroy","getAltitudeAtLocation","getHtr","getLla","getScale","init","loadModels","move","objectList","on","preProcessObjects","rotate","scale","unloadModels","update","updateCollidables","updateDayNightTextures","zoomLevel"],"geofs.perlin":["dotGridGradient","get","gradient","lerp","normalizationRatio","size"],"geofs.radio":["ADFFrequencyRange","COMFrequencyRange","NAVFrequencyRange","OBSKnob","activeCOMFrequency","adfKnob","atc","clear","comKnob","disableAllIdent","displayADFFrequency","displayCOMFrequency","displayNAVFrequency","displayOBS","enableUnitIdent","frequencyScanInterval","hide","identSequencer","init","isCOMOn","loadCOMFrequencies","navKnob","pushToTalk","scanFrequenciesAround","scanUnitFrequency","show","startIdent","stopIdent","toggle","toggleCOM","tunableCOMFrequencies","tuneADFFrequency","tuneCOMFrequency","tuneNAVFrequency","units","update","visible"],"geofs.radio.atc":["ATCMessages","ATCMessagesLength","callAI","init"],"geofs.runways":["defaultLength","defaultPadding","defaultWidth","generateRunwayId","getNearRunways","getNearestRunway","imageryLayers","imageryOpacity","init","lastRunwayTestLocation","modelRunwayWidth","modelVerticalOffset","modelVisibility","nearRunways","newRunwayFromGridRecord","newRunwayFromNavaidId","newRunwayFromNavaidObject","redraw","refresh","refreshDistanceThreshold","refreshRate","reset","runway","runwayNumberLimit","runwaysCheckTimeout","setCircuitVisibility","setRunwayDistance","setRunwayModelVisibility","tempRunways","thresholdLength","thresholdToAimingPoint","tileLength","toggleRunwayCircuit"],"geofs.runwaysLights":["PAPI","lightBillboardOptions","lightElevation","papiBillboardOptions","templateCenter","thresholdLightTemplate","turnAllOff","turnAllOn","updateAll"],"geofs.speech":["addRecognitionListener","availableVoices","cancel","commandSpoken","destroy","getVoice","getVoices","init","initialized","pitch","rate","recognition","recognitionListeners","selectedVoice","setLanguage","setVoice","speak","startRecognition","stopRecognition","synthesis","textSpoken","valueSpoken","volume","wordsSpoken"],"geofs.trees":["addTrees3DTiles","alphaCutoutShadows","destroy","getScreenSpaceError","init","makeTextureURL","maxLevels","qualityLevels","screenSpaceErrorLevels","seasonChangeHandlerSet","shader","simple3DTileProvider","tileset","update","updateQuality","updateScreenSpaceError","updateSeasonTextures"],"geofs.userRecord":["id","muteListMap","sessionId"],"geofs.utils":["IASToTAS","IAStoMach","TASToIAS","arrayToFixed","bearingBetweenLocations","booleanToBinary","capitalizeFirstLetter","displayAltitude","distanceBetweenLocations","easingFunctions","executeOnceWithinTime","fastNow","functionsMap","getFunctionFromString","hash","hashCode","hourStamp","htrFromHeadingNormal","isWebglSupported","knotsToMach","lastNow","limitRate","llaDistanceInMeters","llaDistanceInMeters3D","lookAt","machToIAS","machToKnots","machToMs","morseMap","msToMach","now","parseAltitude","pivotArray","sortLocationByDistance","stickyRounding","textToMorse","throttleWithDefault","timeProvider","toFixedFloat","updateTime","wordToDigit"],"instruments":["Renderer","add","closeExternalWindow","closedExternalWindow","containers","defaultMargin","definitions","externalWindow","groups","hide","init","list","manipulators","margins","openExternalWindow","php","rendererInstancesByName","rescale","reset","setOpacity","show","stackPosition","toggle","update","updateCockpitPositions","updateScreenPositions","visible"],"multiplayer":["User","avgPing","banUser","blockUser","chatMessage","chatMessageId","flightSharing","getServerTime","getUser","init","loadModels","mapUpdatePeriod","minPing","minUpdateDelay","myId","nbUsers","on","sendUpdate","serverTimeOffset","setChatMessage","setNbUsers","start","startMapUpdate","startUpdates","started","stop","stopUpdates","update","updateUsers","users","visibleUsers"],"multiplayer.flightSharing":["accept","accepted","control","host","incoming","init","peer","peerUpdate","refuse","request","status","stop","swapControl","timeout","waspeer","willpeer"],"ui":["$viewport","Text","addMouseUpHandler","applyPreferences","chat","clearPlayerList","closeMap","collapseLeft","expandLeft","hideCrashNotification","hideManipulatorCursor","hud","init","initPlayerList","isFullscreen","mouseUpHandlers","notification","notify","openMap","panel","playerMarkers","runMouseUpHandlers","showCrashNotification","showManipulatorCursor","toggleButton","toggleFullscreen","userDialog","vr"],"ui.chat":["$container","hideInput","init","maxNumberMessages","publish","removeUserMessages","showInput","visibility"],"ui.hud":["autopilotIndicator"],"ui.notification":["show","showOnce"],"ui.panel":["expendItem","hide","init","show","toggle","toggleItem"],"ui.userDialog":["close","init","open"],"ui.vr":["init","toggle"],"weather":["METARCloudCover","METARProxy","METARThermalPotential","Wind","activeWindLayer","adaptMETAR","animate","animationRate","atmosphere","atmosphericDisturbance","atmosphericDisturbanceScale","belowCloudsBrightness","clouds","contrailAltitude","contrailTemperatureThreshold","currentWindDirection","currentWindSpeed","currentWindSpeedMs","currentWindVector","currentWindVectorLla","currentWindVectorWC","defaults","definition","definitionBounds","generateDefinition","getLocalThermal","getLocalTurbulence","getSunOcclusion","getThermalColumn","getThermalStrength","init","initWind","interval","isSnowable","localSeason","localTime","manualClimate","manualDefinition","manualQuality","manualSeason","manualTimeOfDay","manualWeatherUIContainer","minimumCloudCover","realTimeCloudMap","realTimeCloudTexture","refresh","reset","roundedLatitude","sanitizedDefinition","seasonRatio","set","setAdvanced","setDateAndTime","setManual","setThermals","setWindIndicatorVisibility","sunOcclusion","thermals","thermalsFollowSun","timeRatio","update","updateRate","windActive","windLayers","windOff"],"weather.atmosphere":["airDensityAtAltitude","airPressureAtAltitude","airTempAtAltitude","airTempAtAltitudeKelvin","computeAirPressureAtAltitude","init","update"],"weather.clouds":["HEAP_FREQ","NOISE_SIZE","SCALE","TOWER_CEILING_KNEE","TOWER_MAX_TOP","TOWER_VERTICAL","g","init","noise","r","sample","smoothstep","windOffset"]}};
  // API_SURFACE_JSON_END

  const VERSION = "1.0.0";
  const PRIVATE_KEY = /^[_$]/;

  /* ------------------------------------------------------------------ *
   * Pure helpers (unit tested)
   * ------------------------------------------------------------------ */

  /**
   * Diff the declared API surface against live runtime objects.
   * @param {{scopes: Record<string, string[]>}} surface
   * @param {(path: string) => any} resolve returns the runtime object for a scope path
   */
  function diffSurface(surface, resolve) {
    const scopes = [];
    let missingTotal = 0;
    let extraTotal = 0;
    for (const path of Object.keys(surface.scopes || {})) {
      const declared = surface.scopes[path] || [];
      const runtime = resolve(path);
      if (runtime === undefined || runtime === null) {
        scopes.push({ path, missing: declared.slice(), extras: [], privateExtras: 0, runtimeType: typeof runtime });
        missingTotal += declared.length;
        continue;
      }
      const runtimeKeys = typeof runtime === "object" || typeof runtime === "function" ? Object.keys(runtime) : [];
      const declaredSet = new Set(declared);
      const runtimeSet = new Set(runtimeKeys);
      const missing = declared.filter((n) => {
        if (runtimeSet.has(n)) return false;
        // Namespaces declared as nested blocks may live on the same object.
        return !(typeof runtime === "function" && n in runtime);
      });
      const extras = [];
      let privateExtras = 0;
      for (const key of runtimeKeys) {
        if (declaredSet.has(key)) continue;
        if (PRIVATE_KEY.test(key)) privateExtras++;
        else extras.push(key);
      }
      scopes.push({
        path: path || "(globals)",
        missing,
        extras: extras.sort(),
        privateExtras,
        runtimeType: typeof runtime,
      });
      missingTotal += missing.length;
      extraTotal += extras.length;
    }
    return { scopes, missingTotal, extraTotal };
  }

  /**
   * Classify an aircraft definition record as real / dummy / broken.
   * Tolerant to flat records and `{ definition: {...} }` wrappers.
   * @param {any} record parsed definition record or {__error} marker
   */
  function classifyAircraftRecord(record) {
    const reasons = [];
    if (!record || typeof record !== "object") {
      return { status: "broken", score: 0, reasons: ["record missing or not an object"] };
    }
    if (record.__error) {
      return { status: "broken", score: 0, reasons: [`record fetch/parse failed: ${record.__error}`] };
    }
    const def = record.definition && typeof record.definition === "object" ? record.definition : record;
    let score = 0;

    const mass = Number(def.mass ?? record.mass);
    if (Number.isFinite(mass) && mass > 0) {
      score += 2;
      reasons.push(`mass=${mass}`);
    }
    const engines = def.engines ?? record.engines;
    if (Array.isArray(engines) && engines.length > 0) {
      score += 2;
      reasons.push(`engines=${engines.length}`);
    } else if (engines && typeof engines === "object" && Object.keys(engines).length > 0) {
      score += 2;
      reasons.push(`engines=${Object.keys(engines).length}`);
    }
    const vspeeds = def.Vspeeds ?? record.Vspeeds;
    if (vspeeds && typeof vspeeds === "object") {
      const numeric = Object.values(vspeeds).filter((v) => Number.isFinite(Number(v)) && Number(v) > 0).length;
      if (numeric >= 2) {
        score += 2;
        reasons.push(`Vspeeds=${numeric}`);
      }
    }
    const models = def.models ?? record.models ?? def.liveries ?? record.liveries;
    if (Array.isArray(models) && models.length > 0) {
      score += 1;
      reasons.push(`models=${models.length}`);
    } else if (models && typeof models === "object" && Object.keys(models).length > 0) {
      score += 1;
      reasons.push(`models=${Object.keys(models).length}`);
    }
    if (def.cockpit !== undefined || def.cameras !== undefined || def.autopilot !== undefined) {
      score += 1;
      reasons.push("cockpit/cameras/autopilot present");
    }
    const keyCount = Object.keys(def).length;
    if (keyCount === 0) reasons.push("definition is empty");
    else reasons.push(`keys=${keyCount}`);

    if (record.__partial) reasons.push("record fetched from fallback candidate");
    if (score >= 3) return { status: "real", score, reasons };
    if (score >= 1) return { status: "weak", score, reasons };
    return { status: "dummy", score, reasons };
  }

  function validateNavaids(rows) {
    const errors = [];
    if (!Array.isArray(rows)) return { ok: false, count: 0, errors: ["navaids: not an array"] };
    let checked = 0;
    for (let i = 0; i < rows.length && errors.length < 20; i++) {
      const r = rows[i];
      checked++;
      if (!Array.isArray(r) || r.length < 8) {
        errors.push(`navaids[${i}]: expected array row with >=8 columns`);
        continue;
      }
      const lat = Number(r[4]);
      const lon = Number(r[5]);
      if (!Number.isFinite(lat) || lat < -90 || lat > 90) errors.push(`navaids[${i}]: bad lat ${r[4]}`);
      if (!Number.isFinite(lon) || lon < -180 || lon > 180) errors.push(`navaids[${i}]: bad lon ${r[5]}`);
    }
    return { ok: errors.length === 0, count: rows.length, checked, errors };
  }

  function validateRunways(rows) {
    const errors = [];
    if (!Array.isArray(rows)) return { ok: false, count: 0, errors: ["runways: not an array"] };
    for (let i = 0; i < rows.length && errors.length < 20; i++) {
      const r = rows[i];
      if (!Array.isArray(r) || r.length < 7) {
        errors.push(`runways[${i}]: expected array row with >=7 columns`);
        continue;
      }
      const lat = Number(r[2]);
      const lon = Number(r[3]);
      if (!Number.isFinite(lat) || lat < -90 || lat > 90) errors.push(`runways[${i}]: bad lat ${r[2]}`);
      if (!Number.isFinite(lon) || lon < -180 || lon > 180) errors.push(`runways[${i}]: bad lon ${r[3]}`);
      if (!String(r[0] || "").includes("|")) errors.push(`runways[${i}]: name missing ident|heading|icao`);
    }
    return { ok: errors.length === 0, count: rows.length, errors };
  }

  function validateAirportList(map) {
    const errors = [];
    if (!map || typeof map !== "object") return { ok: false, count: 0, errors: ["mainAirportList: not an object"] };
    const icaos = Object.keys(map);
    for (const icao of icaos.slice(0, 500)) {
      if (errors.length >= 20) break;
      const rec = map[icao];
      if (!Array.isArray(rec) || rec.length < 2) {
        errors.push(`${icao}: expected [lat, lon, ...]`);
        continue;
      }
      const lat = Number(rec[0]);
      const lon = Number(rec[1]);
      if (!Number.isFinite(lat) || lat < -90 || lat > 90) errors.push(`${icao}: bad lat ${rec[0]}`);
      if (!Number.isFinite(lon) || lon < -180 || lon > 180) errors.push(`${icao}: bad lon ${rec[1]}`);
    }
    return { ok: errors.length === 0, count: icaos.length, errors };
  }

  function validateComFrequencies(map) {
    const errors = [];
    if (!map || typeof map !== "object") return { ok: false, count: 0, errors: ["COMFrequencies: not an object"] };
    const icaos = Object.keys(map);
    for (const icao of icaos.slice(0, 500)) {
      if (errors.length >= 20) break;
      const rec = map[icao];
      if (!rec || typeof rec !== "object") {
        errors.push(`${icao}: expected frequency table`);
        continue;
      }
      for (const [type, freq] of Object.entries(rec)) {
        const f = Number(freq);
        if (!Number.isFinite(f) || f < 108 || f > 137) errors.push(`${icao}.${type}: freq out of COM range ${freq}`);
      }
    }
    return { ok: errors.length === 0, count: icaos.length, errors };
  }

  function summarize(report) {
    const summary = { pass: 0, warn: 0, fail: 0, info: 0 };
    const bump = (status) => {
      if (status === "pass") summary.pass++;
      else if (status === "warn") summary.warn++;
      else if (status === "fail") summary.fail++;
      else summary.info++;
    };
    const walk = (node) => {
      if (!node || typeof node !== "object") return;
      if (typeof node.status === "string") bump(node.status);
      for (const value of Object.values(node)) {
        if (Array.isArray(value)) value.forEach(walk);
        else if (value && typeof value === "object") walk(value);
      }
    };
    walk(report);
    return summary;
  }

  /* ------------------------------------------------------------------ *
   * Browser-side runtime (runs on the real GeoFS page)
   * ------------------------------------------------------------------ */

  function ref() {
    return typeof globalThis !== "undefined" ? globalThis : window;
  }

  function resolvePath(path) {
    if (!path || path === "(globals)") return ref();
    let node = ref();
    for (const part of path.split(".")) {
      if (node === undefined || node === null) return undefined;
      node = node[part];
    }
    return node;
  }

  async function waitForGeoFS(opts) {
    const timeout = (opts && opts.timeout) || 60000;
    const interval = (opts && opts.interval) || 250;
    const startedAt = Date.now();
    return new Promise(function (resolve, reject) {
      function check() {
        const g = ref().geofs;
        const ready =
          g &&
          g.api &&
          g.api.viewer &&
          g.aircraft &&
          g.aircraft.instance &&
          g.aircraft.instance.llaLocation;
        if (ready) {
          resolve({
            version: g.version,
            url: ref().location.href,
            production: !!g.PRODUCTION,
            aircraft: g.aircraft.instance.aircraftRecord && g.aircraft.instance.aircraftRecord.name,
            waitedMs: Date.now() - startedAt,
          });
          return;
        }
        if (Date.now() - startedAt > timeout) {
          reject(new Error("GeoFS did not become ready within " + timeout + "ms"));
          return;
        }
        setTimeout(check, interval);
      }
      check();
    });
  }

  async function fetchJson(path) {
    const cacheBuster = ref().geofs && ref().geofs.killCache ? ref().geofs.killCache : "";
    const url = path + (cacheBuster ? (path.includes("?") ? "&" : "?") + cacheBuster.replace(/^\?/, "") : "");
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;
    try {
      const res = await fetch(url, { credentials: "same-origin", signal: controller && controller.signal });
      if (!res.ok) throw new Error("HTTP " + res.status + " for " + url);
      return await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function auditSurface() {
    if (!API_SURFACE || !API_SURFACE.scopes) {
      return { status: "warn", note: "embedded API surface missing - run npm run live:surface" };
    }
    const diff = diffSurface(API_SURFACE, resolvePath);
    return {
      status: diff.missingTotal > 0 ? "warn" : "pass",
      missingTotal: diff.missingTotal,
      extraTotal: diff.extraTotal,
      scopes: diff.scopes,
    };
  }

  async function collectRealData() {
    const out = {};
    const attempt = async function (id, path, validator) {
      try {
        const json = await fetchJson(path);
        const result = validator(json);
        out[id] = Object.assign({ status: result.ok ? "pass" : "fail", source: path }, result);
      } catch (e) {
        out[id] = { status: "warn", source: path, count: 0, errors: [String((e && e.message) || e)] };
      }
    };
    await attempt("navaids", "data/navaids.json", validateNavaids);
    await attempt("runways", "data/runways.json", validateRunways);
    await attempt("fixes", "data/fixes.json", function (rows) {
      const ok = Array.isArray(rows);
      return { ok, count: ok ? (rows[0] ? Object.keys(rows[0]).length : rows.length) : 0, errors: ok ? [] : ["fixes: unexpected shape"] };
    });
    const g = ref().geofs || {};
    out.airports = Object.assign({ status: "info" }, validateAirportList(g.mainAirportList || {}));
    if (!out.airports.ok) out.airports.status = "warn";
    out.comFrequencies = Object.assign({ status: "info" }, validateComFrequencies(g.COMFrequencies || {}));
    if (!out.comFrequencies.ok) out.comFrequencies.status = "warn";
    const list = g.aircraftList || {};
    out.aircraftList = {
      status: Object.keys(list).length > 0 ? "pass" : "fail",
      count: Object.keys(list).length,
      community: Object.values(list).filter(function (e) { return e && e.community; }).length,
      local: Object.values(list).filter(function (e) { return e && e.local; }).length,
      errors: [],
    };
    return out;
  }

  function definitionCandidates(entry, currentFileName) {
    let base = entry && entry.path;
    if (!base && entry && entry.dir) base = String(entry.dir).replace(/\|/g, "/");
    if (!base) return [];
    if (base.slice(-1) !== "/") base += "/";
    const names = [];
    if (currentFileName) names.push(currentFileName);
    for (const n of ["aircraft.json", "record.json", "definition.json"]) {
      if (!names.includes(n)) names.push(n);
    }
    return names.map(function (n) { return base + n; });
  }

  async function fetchDefinition(entry, currentFileName) {
    for (const url of definitionCandidates(entry, currentFileName)) {
      try {
        const json = await fetchJson(url);
        return { record: json, url: url };
      } catch (e) {
        /* try next candidate */
      }
    }
    return { record: { __error: "no definition candidate resolved" }, url: null };
  }

  async function auditAircraft(opts) {
    const g = ref().geofs || {};
    const out = { status: "pass", current: null, entries: [], dummy: [], broken: [], weak: [], real: 0, skipped: 0 };
    const instance = g.aircraft && g.aircraft.instance;
    if (instance) {
      const classification = classifyAircraftRecord(
        Object.assign({ __partial: false }, instance.definition || {})
      );
      out.current = {
        id: instance.id || instance.aircraftRecord && instance.aircraftRecord.id,
        name: instance.aircraftRecord && instance.aircraftRecord.name,
        fullPath: instance.fullPath || null,
        modelsReady: typeof instance.areModelsReady === "function" ? instance.areModelsReady() : null,
        classification,
      };
      if (classification.status !== "real") out.status = "warn";
    }
    const list = g.aircraftList || {};
    const ids = Object.keys(list);
    const sample = opts && opts.sample !== undefined ? opts.sample : 20;
    const selected = sample > 0 ? ids.slice(0, sample) : ids;
    let currentFileName = null;
    if (instance && instance.fullPath) {
      const seg = String(instance.fullPath).split("/").filter(Boolean).pop();
      if (seg && /\.json$/i.test(seg)) currentFileName = seg;
    }
    const queue = selected.slice();
    const worker = async function () {
      while (queue.length) {
        const id = queue.shift();
        const entry = list[id];
        const fetched = await fetchDefinition(entry, currentFileName);
        const classification = classifyAircraftRecord(fetched.record);
        const row = { id, name: entry && entry.name, url: fetched.url, status: classification.status, reasons: classification.reasons };
        out.entries.push(row);
        if (classification.status === "real") out.real++;
        else if (classification.status === "dummy") out.dummy.push(row);
        else if (classification.status === "broken") out.broken.push(row);
        else out.weak.push(row);
      }
    };
    const workers = [];
    for (let i = 0; i < 6; i++) workers.push(worker());
    await Promise.all(workers);
    if (out.dummy.length || out.broken.length) out.status = "warn";
    out.audited = out.entries.length;
    out.total = ids.length;
    return out;
  }

  function smokeTests() {
    const g = ref();
    const results = [];
    const add = function (id, title, fn) {
      try {
        const value = fn();
        results.push({ id, title, status: "pass", value: summarizeValue(value) });
      } catch (e) {
        results.push({ id, title, status: "fail", error: String((e && e.message) || e) });
      }
    };
    const expectFinite = function (v, label) {
      if (!Number.isFinite(v)) throw new Error(label + " is not finite: " + v);
      return v;
    };
    const geofs = g.geofs;
    const inst = geofs && geofs.aircraft && geofs.aircraft.instance;

    add("utils.machRoundtrip", "IAStoMach/machToIAS round trip", function () {
      const mach = geofs.utils.IAStoMach(250, 10000);
      const ias = geofs.utils.machToIAS(mach, 10000);
      expectFinite(ias, "roundtrip IAS");
      if (Math.abs(ias - 250) > 2) throw new Error("roundtrip drift " + (ias - 250));
      return ias;
    });
    add("utils.parseAltitude", "parseAltitude('FL350')", function () {
      const alt = geofs.utils.parseAltitude("FL350");
      if (alt !== 35000) throw new Error("expected 35000, got " + alt);
      return alt;
    });
    add("utils.distance", "distanceBetweenLocations on real airports", function () {
      const list = geofs.mainAirportList || {};
      const keys = Object.keys(list);
      if (keys.length < 2) throw new Error("mainAirportList too small");
      const d = geofs.utils.distanceBetweenLocations(
        [list[keys[0]][0], list[keys[0]][1]],
        [list[keys[1]][0], list[keys[1]][1]]
      );
      return expectFinite(d, "distance");
    });
    add("api.screenCoord", "getScreenCoordFromLla at aircraft position", function () {
      const c = geofs.api.getScreenCoordFromLla(inst.llaLocation);
      if (!c || !Number.isFinite(c.x) || !Number.isFinite(c.y)) throw new Error("bad screen coords");
      return c;
    });
    add("api.xyzRoundtrip", "xyz2lla/lla round trip near aircraft", function () {
      const back = geofs.api.xyz2lla([100, 100, 0], inst.llaLocation);
      if (!Array.isArray(back) || back.length < 2) throw new Error("bad lla");
      return back.slice(0, 2);
    });
    add("api.sunOcclusion", "currentSunOcclusion()", function () {
      return expectFinite(geofs.api.currentSunOcclusion(), "sunOcclusion");
    });
    add("animation.liveValues", "animation values kias/altitude/heading", function () {
      const out = {};
      for (const key of ["kias", "altitude", "heading", "verticalSpeed"]) {
        const v = geofs.animation.getValue(key);
        if (v !== undefined && v !== null && !Number.isFinite(Number(v))) {
          throw new Error(key + " not numeric: " + v);
        }
        out[key] = v;
      }
      return out;
    });
    add("weather.thermal", "getLocalThermal at aircraft position", function () {
      const v = g.weather.getLocalThermal(inst.llaLocation);
      if (!Array.isArray(v) || v.length !== 3) throw new Error("bad thermal vector");
      return v;
    });
    add("weather.metarCover", "METARCloudCover table", function () {
      const t = g.weather.METARCloudCover;
      if (!t || t.OVC !== 100) throw new Error("METARCloudCover malformed");
      return t;
    });
    add("nav.navaid", "nav.getNavaid(0) + isNavaidInRange", function () {
      const n = geofs.nav.getNavaid(0);
      if (!n) throw new Error("no navaid 0");
      return { type: n.type, inRange: geofs.nav.isNavaidInRange(n) };
    });
    add("radio.comStack", "radio COM frequencies", function () {
      const r = geofs.radio;
      if (!r.tunableCOMFrequencies || !r.tunableCOMFrequencies.length) r.loadCOMFrequencies();
      if (!r.tunableCOMFrequencies.length) throw new Error("no tunable COM frequencies");
      return { count: r.tunableCOMFrequencies.length, comOn: r.isCOMOn() };
    });
    add("radio.tuneRestore", "tune COM through two frequencies and restore", function () {
      const r = geofs.radio;
      const before = r.units.COM1.frequency;
      r.tuneCOMFrequency(121.5, null, "COM1");
      const first = r.units.COM1.frequency;
      r.tuneCOMFrequency(118.25, null, "COM1");
      const second = r.units.COM1.frequency;
      r.tuneCOMFrequency(before, null, "COM1");
      if (first === second) throw new Error("tune had no effect");
      return { before, first, second };
    });
    add("atc.formatters", "ATC voice formatters", function () {
      const ATC = geofs.ATC;
      if (!ATC) throw new Error("geofs.ATC missing");
      const alt = ATC.fAlt(5000);
      const hdg = ATC.fHeading(270);
      if (!alt || !alt.t || !hdg || !hdg.t) throw new Error("formatter output malformed");
      return { alt: alt.t, hdg: hdg.t, level: ATC.level() };
    });
    add("atc.status", "ATC statusItems with live state", function () {
      const s = geofs.ATC.statusItems();
      if (!s || typeof s !== "object") throw new Error("bad statusItems");
      return { station: s.station, items: Array.isArray(s.items) ? s.items.length : 0 };
    });
    add("flightPlan.plan", "flight plan waypoint array", function () {
      const fp = geofs.flightPlan;
      if (!Array.isArray(fp.waypointArray)) throw new Error("waypointArray missing");
      return { waypoints: fp.waypointArray.length };
    });
    add("controls.joystick", "joystick poll + orientation", function () {
      return {
        joystick: typeof g.controls.joystick.poll === "function" ? g.controls.joystick.poll() : null,
        orientation: typeof g.controls.orientation.isAvailable === "function" ? g.controls.orientation.isAvailable() : null,
      };
    });
    add("instruments.stack", "instrument list", function () {
      const count = Object.keys(g.instruments.list || {}).length;
      if (!count) throw new Error("no instruments registered");
      return { count };
    });
    add("multiplayer.users", "multiplayer visible users shape", function () {
      const users = g.multiplayer.visibleUsers || {};
      return { visible: Object.keys(users).length, avgPing: g.multiplayer.avgPing || 0 };
    });
    add("ui.hud", "ui HUD hooks", function () {
      if (typeof g.ui.hud.autopilotIndicator !== "function") throw new Error("ui.hud.autopilotIndicator missing");
      return true;
    });
    add("fx.globe", "fx.globe water layer", function () {
      const globe = geofs.fx.globe;
      if (!globe || typeof globe.create !== "function") throw new Error("fx.globe missing");
      return { waterFX: globe.waterFX, waterSSR: globe.waterSSR };
    });
    return results;
  }

  function summarizeValue(v) {
    try {
      const s = JSON.stringify(v);
      return s && s.length > 200 ? s.slice(0, 200) + "..." : s;
    } catch (e) {
      return String(v);
    }
  }

  /** Minimal standalone capture used when the EFI userscript is not injected. */
  async function harnessCapture() {
    const g = ref();
    const doc = g.document;
    const warnings = [];
    const out = {
      ok: false,
      mode: "unavailable",
      dataUrl: null,
      width: 0,
      height: 0,
      warnings,
      source: "harness",
      capturedAt: new Date().toISOString(),
    };
    const viewer = g.geofs && g.geofs.api && g.geofs.api.viewer;
    const canvas = (viewer && (viewer.canvas || (viewer.scene && viewer.scene.canvas))) || (doc && doc.querySelector("canvas"));
    if (!canvas) {
      warnings.push("no game canvas found");
      return out;
    }
    try {
      if (viewer && viewer.render) viewer.render();
    } catch (e) {
      warnings.push("render failed: " + String(e));
    }
    let dataUrl = null;
    try {
      dataUrl = canvas.toDataURL("image/png");
    } catch (e) {
      warnings.push("canvas.toDataURL failed: " + String(e));
    }
    if (!dataUrl) return out;
    out.width = canvas.width || 0;
    out.height = canvas.height || 0;
    out.dataUrl = dataUrl;
    out.ok = true;
    out.mode = "game-only";
    if (doc && typeof doc.createElement === "function") {
      try {
        const c = doc.createElement("canvas");
        c.width = out.width;
        c.height = out.height + 32;
        const ctx = c.getContext && c.getContext("2d");
        if (ctx) {
          const img = new Image();
          await new Promise(function (resolve, reject) {
            img.onload = resolve;
            img.onerror = reject;
            img.src = dataUrl;
          });
          ctx.drawImage(img, 0, 0);
          ctx.fillStyle = "rgba(10,16,24,0.9)";
          ctx.fillRect(0, out.height, out.width, 32);
          ctx.fillStyle = "#dce6f0";
          ctx.font = "13px monospace";
          ctx.fillText(
            "GeoFS Live Check frame | " + out.capturedAt + " | geofs " + (g.geofs.version ?? "?") + " | EFI not injected",
            8,
            out.height + 20
          );
          dataUrl = c.toDataURL("image/png");
          out.height += 32;
          out.mode = "annotated";
        }
      } catch (e) {
        warnings.push("banner composite failed: " + String(e));
      }
    }
    out.dataUrl = dataUrl;
    return out;
  }

  /**
   * Capture a game frame for extension testing. Prefers the GeoFS-EFI
   * userscript's own captureTestFrame (game + extension UI overlay), and
   * falls back to a standalone game frame when EFI is not injected.
   */
  async function captureFrame(options) {
    const g = ref();
    const efiCapture =
      g.flightAssistant && typeof g.flightAssistant.captureTestFrame === "function"
        ? g.flightAssistant.captureTestFrame
        : null;
    if (efiCapture) {
      try {
        const result = await efiCapture({ includeDomOverlay: true });
        return { source: "geofs-efi", status: result && result.ok ? "pass" : "warn", result };
      } catch (e) {
        const fallback = await harnessCapture();
        fallback.warnings.unshift("EFI captureTestFrame failed: " + String((e && e.message) || e));
        return { source: "harness", status: fallback.ok ? "warn" : "fail", result: fallback };
      }
    }
    const result = await harnessCapture();
    return { source: "harness", status: result.ok ? "warn" : "fail", result };
  }

  function saveFrame() {
    const frame = lastReport && lastReport.frame && lastReport.frame.result;
    if (!frame || !frame.dataUrl) return;
    const a = ref().document.createElement("a");
    a.href = frame.dataUrl;
    a.download = "geofs-live-frame-" + Date.now() + ".png";
    a.click();
  }

  function deploymentChecks() {
    const g = ref();
    const checks = [];
    const efi = g.flightAssistant;
    checks.push({
      id: "efi.present",
      title: "userscript runtime (window.flightAssistant)",
      status: efi ? "pass" : "warn",
      value: efi ? typeof efi : "not injected",
    });
    if (efi) {
      const keys = Object.keys(efi).slice(0, 12);
      checks.push({ id: "efi.keys", title: "EFI runtime keys", status: "info", value: keys.join(", ") });
    }
    checks.push({
      id: "efi.version",
      title: "EFI build version (__EFI_VERSION__)",
      status: "info",
      value: g.__EFI_VERSION__ || "unknown (dev build?)",
    });
    const gm = typeof g.GM_info !== "undefined" ? g.GM_info : null;
    if (gm && gm.script) {
      const mismatch = g.__EFI_VERSION__ && gm.script.version && gm.script.version !== g.__EFI_VERSION__;
      checks.push({
        id: "efi.metaVersion",
        title: "userscript meta version",
        status: mismatch ? "warn" : "pass",
        value: gm.script.version + (mismatch ? " (differs from build " + g.__EFI_VERSION__ + ")" : ""),
      });
    }
    return { status: checks.some((c) => c.status === "fail") ? "fail" : "info", checks };
  }

  function renderPanel(report) {
    const doc = ref().document;
    if (!doc || !doc.body) return;
    const old = doc.getElementById("geofs-live-check-panel");
    if (old) old.remove();
    const summary = report.summary;
    const panel = doc.createElement("div");
    panel.id = "geofs-live-check-panel";
    panel.style.cssText =
      "position:fixed;top:72px;right:16px;z-index:99999;width:380px;max-height:70vh;overflow:auto;" +
      "background:rgba(16,22,30,.94);color:#dce6f0;font:12px/1.5 system-ui,sans-serif;" +
      "border:1px solid #3b4a5a;border-radius:10px;padding:12px 14px;box-shadow:0 8px 24px rgba(0,0,0,.45);";
    const rows = [];
    rows.push(
      "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:8px'>" +
      "<strong style='font-size:13px'>GeoFS Live Check</strong>" +
      "<span><button id='glc-close' style='margin-left:6px'>x</button></span></div>"
    );
    rows.push(
      "<div style='margin-bottom:8px'>" +
      "<span style='color:#7ee2a0'>pass " + summary.pass + "</span> &nbsp;" +
      "<span style='color:#ffd479'>warn " + summary.warn + "</span> &nbsp;" +
      "<span style='color:#ff8f8f'>fail " + summary.fail + "</span> &nbsp;" +
      "<span style='color:#9ab'>info " + summary.info + "</span></div>"
    );
    const line = function (label, value, color) {
      rows.push(
        "<div style='display:flex;gap:8px'><span style='flex:0 0 128px;color:#9fb0c0'>" +
        label + "</span><span style='flex:1;color:" + (color || "#dce6f0") + "'>" + value + "</span></div>"
      );
    };
    if (report.connection) {
      line("connection", "GeoFS " + report.connection.version + " ready in " + report.connection.waitedMs + "ms", "#7ee2a0");
      line("aircraft", report.connection.aircraft || "?");
    }
    if (report.surface && report.surface.missingTotal !== undefined) {
      line(
        "API surface",
        report.surface.missingTotal + " declared names missing, " + report.surface.extraTotal + " undocumented found",
        report.surface.missingTotal ? "#ffd479" : "#7ee2a0"
      );
    }
    if (report.data) {
      for (const [id, d] of Object.entries(report.data)) {
        line(id, (d.count !== undefined ? d.count + " rows, " : "") + (d.ok === false ? "INVALID" : "ok"),
          d.ok === false ? "#ff8f8f" : undefined);
      }
    }
    if (report.aircraftAudit) {
      const a = report.aircraftAudit;
      line(
        "aircraft audit",
        a.real + " real / " + a.weak.length + " weak / " + a.dummy.length + " dummy / " + a.broken.length + " broken (of " + a.audited + " sampled)",
        a.dummy.length || a.broken.length ? "#ffd479" : "#7ee2a0"
      );
    }
    if (report.smoke) {
      const failed = report.smoke.filter(function (s) { return s.status === "fail"; });
      line("function smoke", (report.smoke.length - failed.length) + "/" + report.smoke.length + " passed",
        failed.length ? "#ff8f8f" : "#7ee2a0");
      for (const f of failed) rows.push("<div style='color:#ff8f8f;padding-left:136px'>" + f.id + ": " + f.error + "</div>");
    }
    if (report.frame && report.frame.result && report.frame.result.dataUrl) {
      rows.push(
        "<div style='margin:8px 0'><img src='" + report.frame.result.dataUrl +
        "' alt='test frame' style='width:100%;border-radius:6px;border:1px solid #3b4a5a'/>" +
        "<div style='color:#9fb0c0;margin-top:2px'>frame: " + report.frame.source +
        " / " + report.frame.result.mode + "</div></div>"
      );
    }
    rows.push(
      "<div style='margin-top:10px;display:flex;gap:6px;flex-wrap:wrap'>" +
      "<button id='glc-frame'>Capture Frame</button>" +
      "<button id='glc-save-frame'>Save PNG</button>" +
      "<button id='glc-download'>Download JSON</button>" +
      "<button id='glc-copy'>Copy summary</button>" +
      "<button id='glc-rerun'>Re-run</button></div>"
    );
    panel.innerHTML = rows.join("");
    doc.body.appendChild(panel);
    panel.querySelector("#glc-close").addEventListener("click", function () { panel.remove(); });
    panel.querySelector("#glc-download").addEventListener("click", function () { download(); });
    panel.querySelector("#glc-copy").addEventListener("click", function () {
      const text = JSON.stringify(report.summary) + "\n" + JSON.stringify(report.smoke || [], null, 2);
      (ref().navigator.clipboard ? ref().navigator.clipboard.writeText(text) : Promise.reject())
        .catch(function () { ref().prompt("Copy report:", text); });
    });
    panel.querySelector("#glc-rerun").addEventListener("click", function () { run(); });
    panel.querySelector("#glc-frame").addEventListener("click", function () {
      captureFrame().then(function (frame) {
        lastReport = lastReport || {};
        lastReport.frame = frame;
        renderPanel(lastReport);
      });
    });
    panel.querySelector("#glc-save-frame").addEventListener("click", function () { saveFrame(); });
  }

  let lastReport = null;

  function download() {
    if (!lastReport) return;
    const blob = new Blob([JSON.stringify(lastReport, null, 2)], { type: "application/json" });
    const a = ref().document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "geofs-live-report-" + Date.now() + ".json";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }

  async function run(opts) {
    const options = opts || {};
    const report = {
      tool: "geofs-live-check",
      version: VERSION,
      startedAt: new Date().toISOString(),
      meta: {
        url: ref().location ? ref().location.href : null,
        userAgent: ref().navigator ? ref().navigator.userAgent : null,
      },
      phases: {},
    };
    const phase = async function (id, fn) {
      try {
        report[id] = await fn();
      } catch (e) {
        report[id] = { status: "fail", error: String((e && e.message) || e) };
      }
      return report[id];
    };
    report.connection = await phase("connection", function () {
      return waitForGeoFS(options).then(function (meta) {
        return Object.assign({ status: "pass" }, meta);
      });
    });
    if (report.connection.status === "fail") {
      report.summary = summarize(report);
      lastReport = report;
      ref().__GEOFS_LIVE_REPORT__ = report;
      renderPanel(report);
      return report;
    }
    await phase("surface", auditSurface);
    await phase("data", collectRealData);
    await phase("aircraftAudit", function () { return auditAircraft(options); });
    await phase("smoke", async function () {
      return smokeTests();
    });
    await phase("deployment", async function () {
      return deploymentChecks();
    });
    if (options.frame !== false) {
      await phase("frame", function () {
        return captureFrame(options);
      });
    }
    report.finishedAt = new Date().toISOString();
    report.summary = summarize(report);
    lastReport = report;
    ref().__GEOFS_LIVE_REPORT__ = report;
    ref().__GEOFS_LIVE_CHECK_DONE__ = true;
    renderPanel(report);
    console.log("[GeoFSLiveCheck] finished", report.summary, report);
    return report;
  }

  return {
    VERSION,
    API_SURFACE,
    run,
    download,
    captureFrame,
    saveFrame,
    waitForGeoFS,
    auditSurface,
    collectRealData,
    auditAircraft,
    smokeTests,
    deploymentChecks,
    diffSurface,
    classifyAircraftRecord,
    definitionCandidates,
    validateNavaids,
    validateRunways,
    validateAirportList,
    validateComFrequencies,
    summarize,
  };
});
