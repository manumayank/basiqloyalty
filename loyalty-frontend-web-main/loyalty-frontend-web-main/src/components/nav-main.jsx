
// // "use client";

// // import { ChevronRight } from "lucide-react";
// // import {
// //   Collapsible,
// //   CollapsibleContent,
// //   CollapsibleTrigger,
// // } from "@/components/ui/collapsible";
// // import {
// //   SidebarGroup,
// //   SidebarGroupLabel,
// //   SidebarMenu,
// //   SidebarMenuButton,
// //   SidebarMenuItem,
// //   SidebarMenuSub,
// //   SidebarMenuSubButton,
// //   SidebarMenuSubItem,
// // } from "@/components/ui/sidebar";
// // import { Link, useLocation } from "react-router-dom";

// // export function NavMain({ items, dropdownLabel }) {
// //   const location = useLocation();
// //   const pathname = location.pathname;

// //   return (
// //     <SidebarGroup>
// //       <SidebarGroupLabel>{dropdownLabel}</SidebarGroupLabel>
// //       <SidebarMenu className="bg-background">
// //         {items.map((item) => {
           
// //           const isItemActive =
// //             pathname === item.url ||
// //             item?.items?.some((subItem) => pathname === subItem.url);

        
// //           if (item?.items?.length) {
           
            
// //             return (
// //               <Collapsible
// //                 key={item.title}
// //                 asChild
// //                 defaultOpen={isItemActive}
// //                 className="group/collapsible"
// //               >
// //                 <SidebarMenuItem>
// //                   <CollapsibleTrigger asChild>
// //                     <SidebarMenuButton
// //                       tooltip={item.title}
// //                       disabled={item.disabled} 
// //                       className={
// //                         item.disabled
// //                           ? "text-gray-400 cursor-not-allowed"
// //                           : isItemActive
// //                           ? "bg-[#004CAC] font-medium text-white"
// //                           : ""
// //                       }
// //                     >
// //                       {item.icon && <item.icon />}
// //                       <span>{item.title}</span>
// //                       {!item.disabled && (
// //                         <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
// //                       )}
// //                     </SidebarMenuButton>
// //                   </CollapsibleTrigger>

// //                   <CollapsibleContent>
// //                     <SidebarMenuSub>
// //                       {item.items?.map((subItem) => {
// //                         const isActive = pathname === subItem.url;
// //                         return (
// //                           <SidebarMenuSubItem key={subItem.title}>
// //                             {subItem.disabled ? (
// //                               <SidebarMenuSubButton className="text-gray-400 cursor-not-allowed">
// //                                 <span>{subItem.title}</span>
// //                               </SidebarMenuSubButton>
// //                             ) : (
// //                               <SidebarMenuSubButton
// //                                 asChild
// //                                 className={
// //                                   isActive
// //                                     ? "bg-[#004CAC] font-medium text-white"
// //                                     : ""
// //                                 }
// //                               >
// //                                 <Link to={subItem.url}>
// //                                   <span>{subItem.title}</span>
// //                                 </Link>
// //                               </SidebarMenuSubButton>
// //                             )}
// //                           </SidebarMenuSubItem>
// //                         );
// //                       })}
// //                     </SidebarMenuSub>
// //                   </CollapsibleContent>
// //                 </SidebarMenuItem>
// //               </Collapsible>
// //             );
// //           }

// //           //  if item has no sub-items
// //           return (
// //             <SidebarMenuItem key={item.title}>
// //               {item.disabled ? (
// //                 <SidebarMenuButton className="text-gray-400 cursor-not-allowed">
// //                   {item.icon && <item.icon />}
// //                   <span>{item.title}</span>
// //                 </SidebarMenuButton>
// //               ) : (
// //                 <SidebarMenuButton
// //                   asChild
// //                   className={
// //                     (isItemActive ? "bg-[#004CAC] font-medium text-white" : "")+" "+
// //                     "hover:bg-[#186ed8] hover:text-white hover:font-medium"
// //                   }
// //                 >
// //                   <Link to={item?.module_master?.module_url}>
// //                     {item.module_icon_keyword && <item.module_icon_keyword className={`text-[${item?.iconColor}]` +" "+ (isItemActive ? "bg-[#004CAC] font-medium text-white" : "")} />}
// //                     {/* <span>{item?.title}</span> */}
// //                     <span>{item?.module_name}</span>
// //                   </Link>
// //                 </SidebarMenuButton>
// //               )}
// //             </SidebarMenuItem>
// //           );
// //         })}
// //       </SidebarMenu>
// //     </SidebarGroup>
// //   );
// // }


// "use client";

// import React, { useMemo } from "react";
// import { Link, useLocation } from "react-router-dom";
// import { ChevronRight, SquareTerminal } from "lucide-react";

// import {
//   Collapsible,
//   CollapsibleContent,
//   CollapsibleTrigger,
// } from "@/components/ui/collapsible";

// import {
//   SidebarGroup,
//   SidebarGroupLabel,
//   SidebarMenu,
//   SidebarMenuButton,
//   SidebarMenuItem,
//   SidebarMenuSub,
//   SidebarMenuSubButton,
//   SidebarMenuSubItem,
// } from "@/components/ui/sidebar";

// /**
//  * ICON MAP: add backend keywords you use -> lucide components
//  * Add more entries if backend uses other keywords.
//  */
// import {
//   LayoutDashboard,
//   GiftIcon,
//   QrCodeIcon,
//   Printer,
//   BookOpen,
//   Frame,
//   PieChart,
//   Flag,
//   Video,
//   Contact,
//   TableOfContents,
//   GalleryVerticalEnd,
//   AudioWaveform,
//   Command,
//   Bot,
//   Send,
//   LifeBuoy,
//   Settings2,
//   Users,
//   Map,
// } from "lucide-react";

// const ICON_MAP = {
//   LayoutDashboard,
//   GiftIcon,
//   QrCodeIcon,
//   Printer,
//   BookOpen,
//   Frame,
//   PieChart,
//   Flag,
//   Video,
//   Contact,
//   TableOfContents,
//   GalleryVerticalEnd,
//   AudioWaveform,
//   Command,
//   Bot,
//   Send,
//   LifeBuoy,
//   Settings2,
//   Users,
//   Map,
//   SquareTerminal, // fallback alias
// };

// function getIconComponent(keyword) {
//   if (!keyword) return SquareTerminal;
//   return ICON_MAP[keyword] || SquareTerminal;
// }

// export function NavMain({ items, dropdownLabel }) {
//   const location = useLocation();
//   const pathname = location.pathname;

//   return (
//     <SidebarGroup>
//       <SidebarGroupLabel>{dropdownLabel}</SidebarGroupLabel>
//       <SidebarMenu className="bg-background">
//         {items.map((item) => {
           
//           const isItemActive =
//             pathname === item.url ||
//             item?.items?.some((subItem) => pathname === subItem.url);

        
//           if (item?.items?.length) {
           
            
//             return (
//               <Collapsible
//                 key={item.title}
//                 asChild
//                 defaultOpen={isItemActive}
//                 className="group/collapsible"
//               >
//                 <SidebarMenuItem>
//                   <CollapsibleTrigger asChild>
//                     <SidebarMenuButton
//                       tooltip={item.title}
//                       disabled={item.disabled} 
//                       className={
//                         item.disabled
//                           ? "text-gray-400 cursor-not-allowed"
//                           : isItemActive
//                           ? "bg-[#004CAC] font-medium text-white"
//                           : ""
//                       }
//                     >
//                       {item.icon && <item.icon />}
//                       <span>{item.title}</span>
//                       {!item.disabled && (
//                         <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
//                       )}
//                     </SidebarMenuButton>
//                   </CollapsibleTrigger>

//                   <CollapsibleContent>
//                     <SidebarMenuSub>
//                       {item.items?.map((subItem) => {
//                         const isActive = pathname === subItem.url;
//                         return (
//                           <SidebarMenuSubItem key={subItem.title}>
//                             {subItem.disabled ? (
//                               <SidebarMenuSubButton className="text-gray-400 cursor-not-allowed">
//                                 <span>{subItem.title}</span>
//                               </SidebarMenuSubButton>
//                             ) : (
//                               <SidebarMenuSubButton
//                                 asChild
//                                 className={
//                                   isActive
//                                     ? "bg-[#004CAC] font-medium text-white"
//                                     : ""
//                                 }
//                               >
//                                 <Link to={subItem.url}>
//                                   <span>{subItem.title}</span>
//                                 </Link>
//                               </SidebarMenuSubButton>
//                             )}
//                           </SidebarMenuSubItem>
//                         );
//                       })}
//                     </SidebarMenuSub>
//                   </CollapsibleContent>
//                 </SidebarMenuItem>
//               </Collapsible>
//             );
//           }

//           //  if item has no sub-items
//           return (
//             <SidebarMenuItem key={item.title}>
//               {item.disabled ? (
//                 <SidebarMenuButton className="text-gray-400 cursor-not-allowed">
//                   {item.icon && <item.icon />}
//                   <span>{item.title}</span>
//                 </SidebarMenuButton>
//               ) : (
//                 <SidebarMenuButton
//                   asChild
//                   className={
//                     (isItemActive ? "bg-[#004CAC] font-medium text-white" : "")+" "+
//                     "hover:bg-[#186ed8] hover:text-white hover:font-medium"
//                   }
//                 >
//                   <Link to={item?.module_master?.module_url}>
//                     {item.module_icon_keyword && <item.module_icon_keyword className={`text-[${item?.iconColor}]` +" "+ (isItemActive ? "bg-[#004CAC] font-medium text-white" : "")} />}
//                     {/* <span>{item?.title}</span> */}
//                     <span>{item?.module_name}</span>
//                   </Link>
//                 </SidebarMenuButton>
//               )}
//             </SidebarMenuItem>
//           );
//         })}
//       </SidebarMenu>
//     </SidebarGroup>
//   );
// }


"use client";

import React, { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

/* Icon imports — extend this map with any keywords your backend uses */
import {
  LayoutDashboard,
  GiftIcon,
  QrCodeIcon,
  Printer,
  BookOpen,
  Frame,
  PieChart,
  Flag,
  Video,
  Contact,
  TableOfContents,
  GalleryVerticalEnd,
  AudioWaveform,
  Command,
  Bot,
  Send,
  LifeBuoy,
  Settings2,
  Users,
  Map,
  ChevronRight, 
  SquareTerminal 
} from "lucide-react";

const ICON_MAP = {
  LayoutDashboard,
  GiftIcon,
  QrCodeIcon,
  Printer,
  BookOpen,
  Frame,
  PieChart,
  Flag,
  Video,
  Contact,
  TableOfContents,
  GalleryVerticalEnd,
  AudioWaveform,
  Command,
  Bot,
  Send,
  LifeBuoy,
  Settings2,
  Users,
  Map,
  SquareTerminal, 
};

function getIconComponent(keyword) {
  if (!keyword) return SquareTerminal ;
  return ICON_MAP[keyword] || SquareTerminal ;
}

export function NavMain({ items = [], dropdownLabel = "Main" }) {
  const { pathname } = useLocation();

  const seq = (m) => m?.module_master?.sequence ?? m?.sequence ?? 0;

 
const nav = useMemo(() => {
  if (!Array.isArray(items) || items.length === 0) {
    console.log("flatNav: empty");
    return [];
  }


  const seq = (m) => Number(m?.module_master?.sequence ?? m?.sequence ?? 0);

 
  const visible = items.filter((m) => !!m.view);

  const groups = visible.reduce((acc, cur) => {
    const g = cur.module_master?.group ?? cur.module_master?.module_name ?? `__${cur.module_id}`;
    acc[g] = acc[g] || [];
    acc[g].push(cur);
    return acc;
  }, {});


  const groupBlocks = Object.entries(groups).map(([groupKey, groupItems]) => {
    const parent = groupItems.find((it) => it.module_master?.module_url === "#") ?? null;

    const groupSequence = parent ? seq(parent) : Math.min(...groupItems.map((g) => seq(g)));

    
    const children = groupItems
      .filter((it) => it !== parent && it.module_master?.module_url !== "#")
      .sort((a, b) => seq(a) - seq(b))
      .map((c) => ({
        type: "child",
        title: c.module_master?.module_name ?? c.module_name,
        url: c.module_master?.module_url ?? c.module_url,
        iconKeyword: c.module_icon_keyword,
        sequence: seq(c),
        raw: c,
      }));

    // parent block (if available)
    const parentBlock = parent
      ? {
          type: "parent",
          title: parent.module_master?.module_name ?? parent.module_name,
          iconKeyword: parent.module_icon_keyword,
          sequence: seq(parent),
          raw: parent,
          children,
        }
      : null;

    // if no parent, treat groupItems as standalone singles (already sorted by sequence)
    const singlesFromGroup =
      !parent
        ? groupItems
            .sort((a, b) => seq(a) - seq(b))
            .map((m) => ({
              type: "single",
              title: m.module_master?.module_name ?? m.module_name,
              url: m.module_master?.module_url ?? m.module_url,
              iconKeyword: m.module_icon_keyword,
              sequence: seq(m),
              raw: m,
            }))
        : [];

    return {
      groupKey,
      sequence: groupSequence,
      parent: parentBlock,
      children,
      singlesFromGroup,
    };
  });

  // Now build the final flat array:
  //  - sort groupBlocks by their sequence (backend order)
  //  - for each block: if it has parent -> push parent then its children (children already sorted)
  //    otherwise push each single from that group (sorted)
  const flat = [];
  const addedUrls = new Set();

  groupBlocks
    .sort((a, b) => a.sequence - b.sequence)
    .forEach((block) => {
      if (block.parent) {
        // push parent
        flat.push({
          type: "parent",
          title: block.parent.title,
          iconKeyword: block.parent.iconKeyword,
          sequence: block.parent.sequence,
          raw: block.parent.raw,
        });

        // push children (each has sequence) in order
        block.children.forEach((c) => {
          const url = c.url ?? "";
          addedUrls.add(url);
          flat.push({
            type: "child",
            title: c.title,
            url,
            iconKeyword: c.iconKeyword,
            sequence: c.sequence,
            raw: c.raw,
          });
        });
      } else {
        // no parent: push singles for this group (they are ordered by sequence)
        block.singlesFromGroup.forEach((s) => {
          const url = s.url ?? "";
          if (!addedUrls.has(url)) {
            addedUrls.add(url);
            flat.push({
              type: "single",
              title: s.title,
              url,
              iconKeyword: s.iconKeyword,
              sequence: s.sequence,
              raw: s.raw,
            });
          }
        });
      }
    });

  // Final safety: there might be single items not included (edge cases) — add them sorted by sequence
  const remainingSingles = visible
    .filter((m) => m.module_master?.module_url !== "#")
    .filter((m) => {
      const u = m.module_master?.module_url ?? m.module_url ?? "";
      return !addedUrls.has(u);
    })
    .sort((a, b) => seq(a) - seq(b))
    .map((m) => ({
      type: "single",
      title: m.module_master?.module_name ?? m.module_name,
      url: m.module_master?.module_url ?? m.module_url,
      iconKeyword: m.module_icon_keyword,
      sequence: seq(m),
      raw: m,
    }));

  remainingSingles.forEach((s) => flat.push(s));

  // LOG final single flat array (compact table + full data)
  console.groupCollapsed("FINAL FLAT NAV (sorted by module_master.sequence)");
  console.log("flat length =", flat.length);
  console.table(
    flat.map((f) => ({
      type: f.type,
      title: f.title,
      url: f.url ?? "-",
      sequence: f.sequence ?? "-",
    }))
  );
  console.log("full flat array:", flat);
  console.groupEnd();

  return flat;
}, [items]);


  return (
    <SidebarGroup>
      <SidebarGroupLabel>{dropdownLabel}</SidebarGroupLabel>
      <SidebarMenu className="bg-background">
        {nav.map((entry, idx) => {
          // Parent: render collapsible header with its children already adjacent in list.
          if (entry.type === "parent") {
            // determine if any following 'child' entries belong to this parent and are active
            let i = idx + 1;
            let hasActiveChild = false;
            while (i < nav.length && nav[i].type === "child") {
              if (nav[i].url === pathname) {
                hasActiveChild = true;
                break;
              }
              i++;
            }

            const Icon = getIconComponent(entry.iconKeyword);
            return (
              <Collapsible
                key={`parent-${idx}-${entry.title}`}
                asChild
                defaultOpen={hasActiveChild}
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton className="text-sm font-medium">
                      {Icon && <Icon className="mr-2" />}
                      <span>{entry.title}</span>
                      <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {/* Render the children here by scanning forward until next parent/single */}
                      {(() => {
                        const childrenNodes = [];
                        let j = idx + 1;
                        while (j < nav.length && nav[j].type === "child") {
                          const c = nav[j];
                          const isActive = pathname === c.url;
                          childrenNodes.push(
                            <SidebarMenuSubItem key={`child-${j}-${c.title}`}>
                              <SidebarMenuSubButton
                                asChild
                                className={isActive ? "bg-[#004CAC] font-medium text-white" : ""}
                              >
                                <Link to={c.url}>
                                  <span>{c.title}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          );
                          j++;
                        }
                        return childrenNodes;
                      })()}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            );
          }

          if (entry.type === "single") {
            const Icon = getIconComponent(entry.iconKeyword);
            const isActive = pathname === entry.url;
            return (
              <SidebarMenuItem key={`single-${idx}-${entry.title}`}>
                <SidebarMenuButton
                  asChild
                  className={
                    (isActive ? "bg-[#004CAC] font-medium text-white" : "") +
                    " hover:bg-[#186ed8] hover:text-white hover:font-medium"
                  }
                >
                  <Link to={entry.url}>
                    {Icon && <Icon className="mr-2" />}
                    <span>{entry.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          }

          return null;
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}

export default NavMain;

