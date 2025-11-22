import { useMemo } from "react";

export function getAllModulesFromStorage() {
  try {
    const raw = localStorage.getItem("modules");
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to parse modules from localStorage", e);
    return [];
  }
}

const normalize = (p = "") => {
  if (!p) return "";
  let s = p.toString().trim().toLowerCase();
    s = s.replace(/\/+$/, "");           
  if (!s.startsWith("/")) s = "/" + s;
  return s;
};


export function getModuleByUrl(path = window?.location?.pathname || "") {
  const modules = getAllModulesFromStorage();
  if (!modules?.length) return null;

  const search = normalize(path);


  let found = modules.find(m => normalize(m?.module_master?.module_url) === search);
  if (found) return found;
    found = modules.find(m => {
    const u = m?.module_master?.module_url;
    if (!u || u === "#") return false;
        console.log("url====>", u);

    const nu = normalize(u);
    return (nu !== "/" && (search === nu || search.startsWith(nu + "/")));
  });


  const searchSeg = search.split("/").filter(Boolean).pop();
  if (searchSeg) {
    found = modules.find(m => {
      const u = m?.module_master?.module_url;
      if (!u) return false;
      const muSeg = normalize(u).split("/").filter(Boolean).pop();
      return muSeg === searchSeg;
    });
    if (found) return found;
  }

  return null;
}


export function setCurrentModuleUrl(path) {
  try { localStorage.setItem("current_module_url", path); } catch (e) { /* ignore */ }
}

export function useModulePermissions(path = window.location.pathname) {
  const currentModule = useMemo(() => getModuleByUrl(path), [path]);

// console.log("current module ===>" , currentModule);

  // read permission from top-level first, fallback to module_master (defensive)
  const getFlag = (flag) => {
    if (!currentModule) return false;
    return !!(currentModule[flag] ?? currentModule?.module_master?.[flag]);
  };
  

  return {
    module: currentModule,
    canAdd: getFlag("add"),
    canView: getFlag("view"),
    canEdit: getFlag("edit"),
    canDelete: getFlag("delete"),
    canImport: getFlag("import"),
    canExport: getFlag("export"),
    canApprove: getFlag("approval"),
  };
}