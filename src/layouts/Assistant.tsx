import { render } from "solid-js/web";
import {
  onMount,
  onCleanup,
  createSignal,
  For,
} from "solid-js";
import Groups from "../hooks/Groups";
import Group from "../components/Group";
import getAssistantMountPoints from "../assets/json/UserInterface";
import Logger from "../shared/Logger";
import { core } from "../core/CoreEngine";

const log = Logger.create("Assistant");

let reloadUICallback: (() => void) | null = null;

export const reloadUI = () => {
  log.debug("External reload UI called");
  if (reloadUICallback) {
    reloadUICallback();
  } else {
    core.ui.requestReload();
  }
};

const MenuComponent = () => {
  return <GroupsList />;
};

const GroupsList = () => {
  const groups = Groups();

  onMount(() => {
    log.debug("GroupsList mounted with groups:", groups.length);
    if (!flightAssistant.refs) {
      flightAssistant.refs = {};
    }
    for (let i = 0; i < groups.length; i++) {
      let { name, reference } = groups[i];
      flightAssistant.refs[name] = reference;
    }
  });

  onCleanup(() => {
    log.debug("GroupsList cleanup");
  });

  return (
    <>
      <For each={groups}>
        {(group) => {
          return (
            <Group
              name={group.name}
              title={group.title}
              icon={group.icon}
              className={group.className}
              resource={group.resource[0]}
              reference={group.reference}
              onReset={group.onReset}
            />
          );
        }}
      </For>
    </>
  );
};

const ContainerComponent = () => {
  let ref: any;
  const [renderKey, setRenderKey] = createSignal(0);

  const forceReload = () => {
    log.debug("Force reloading UI...");
    if (ref) {
      ref.innerHTML = "";
      setRenderKey((prev) => prev + 1);
      render(() => <MenuComponent />, ref);
      log.debug("UI reloaded with key:", renderKey());
    }
  };

  onMount(() => {
    if (!flightAssistant.refs) flightAssistant.refs = {};
    flightAssistant.refs.container = ref;
    reloadUICallback = forceReload;

    // Connect to core UI reload listener
    const unbind = core.ui.onReloadRequested(forceReload);

    onCleanup(() => {
      unbind();
    });

    log.debug("Reload callback registered with CoreEngine");
  });

  onCleanup(() => {
    if (flightAssistant.refs) flightAssistant.refs.container = null;
    reloadUICallback = null;
  });

  return (
    <>
      <ul
        class="geofs-list geofs-toggle-panel geofs-efi-list bg-gray-200/80 dark:bg-black/70 backdrop-blur-md shadow-2xl overflow-y-auto font-sans text-gray-800 dark:text-gray-300 p-4 space-y-6"
        data-noblur="true"
        data-onshow="{geofs.initializePreferencesPanel()}"
        data-onhide="{geofs.savePreferencesPanel()}"
        ref={ref}
      >
        <MenuComponent />
      </ul>
    </>
  );
};

const ButtonComponent = () => {
  let ref: any;
  onMount(() => {
    if (!flightAssistant.refs) flightAssistant.refs = {};
    flightAssistant.refs.button = ref;
  });

  onCleanup(() => {
    if (flightAssistant.refs) flightAssistant.refs.button = null;
  });

  return (
    <>
      <button
        class="mdl-button mdl-js-button geofs-f-standard-ui"
        id="geofs-efi-button"
        tabindex="0"
        data-upgraded=",MaterialButton"
        data-toggle-panel=".geofs-efi-list"
        data-tooltip-classname="mdl-tooltip--top"
        title="Experimental Flight Interface"
        ref={ref}
      >
        CONFIG
      </button>
    </>
  );
};

export const Container = () => {
  const mountPoint = getAssistantMountPoints().left;
  if (!mountPoint) {
    throw new Error("GeoFS left UI mount point (.geofs-ui-left) was not found.");
  }
  return render(() => <ContainerComponent />, mountPoint);
};

export const Button = () => {
  const mountPoint = getAssistantMountPoints().bottom;
  if (!mountPoint) {
    throw new Error("GeoFS bottom UI mount point (.geofs-ui-bottom) was not found.");
  }
  return render(() => <ButtonComponent />, mountPoint);
};