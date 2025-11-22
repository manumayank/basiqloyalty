// import React, { useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { DataTable } from "../../../layouts/DataTable";
import { moduleColumns } from "./Columns";
import { useGetModulesByDesignationId, useUpdateModulesByDesignationId } from "./useData";
import { useEffect } from "react";

export const ModuleAccessTable =
  ({ selectedRole, title = "", disableUpdates = false, onClose = () => { }, fetchRolesAsync }) => {
    const initialValues = [
      {
        id: "",
        module_name: "",
        view: false,
        edit: false,
        delete: false,
        add: false,
        export: false,
        import: false,
        approval: false,
      },
    ];

    const methods = useForm({ defaultValues: { modules: initialValues } });
    const { control, reset, watch, setValue, handleSubmit } = methods;
    const modulesWatch = watch("modules");
    // optional debugging:
    // console.log("watch modules:", modulesWatch);

    const { fetchModulesById, moduleData } = useGetModulesByDesignationId();
    const { updateModule, isPending: isUpdating } = useUpdateModulesByDesignationId();

    useEffect(() => {
      if (!selectedRole?.id) {
        reset({ modules: initialValues });
        return;
      }

      fetchModulesById(selectedRole.id, {
        onSuccess: (res) => {
          const apiRows = res?.data || [];

          const mapped = apiRows.map((m) => ({
            id: m.module_id ?? m.id ?? "",
            module_name: m.module_name ?? m.moduleName ?? "",
            view: !!m.view,
            edit: !!m.edit,
            delete: !!m.delete,
            add: !!m.add,
            export: !!m.export,
            import: !!m.import,
            approval: !!m.approval,
          }));

          console.log("Mapped modules before reset:", mapped);
          reset({ modules: mapped.length ? mapped : initialValues });
        },
        onError: (err) => {
          console.error("fetchModulesById error:", err);
          reset({ modules: initialValues });
        },
      });
    }, [selectedRole?.id, fetchModulesById, reset]);

    const onSaveModules = (formData) => {

      if (!selectedRole?.id) return console.error("No role selected");

      const payload = {
        id: selectedRole.id,
        modules: formData.modules.map((item) => {

          return (
            {
              module_id: item.id,
              view: !!item.view,
              edit: !!item.edit,
              delete: !!item.delete,
              add: !!item.add,
              export: !!item.export,
              import: !!item.import,
              approval: !!item.approval,
            })
        }),
      };
      console.log("Updating modules payload:", payload);
      updateModule(payload, {
        onSuccess: (res) => {
          if (onClose) onClose();
          if (fetchRolesAsync) fetchRolesAsync({ user_type: "System" });
        },
        onError: (err) => {
          console.error("updateModule error:", err);
        },
      });
    };

    return (
      <FormProvider {...methods}>
        <DataTable
          title={title}
          disableHeader={true}
          disableTabs={!title}
          disableFooter={true}
          userData={moduleData}
          columns={moduleColumns({
            control,
            disableUpdates,
            watch,
            setValue,
            handleTypeChange: () => { },
            limit: 50,
            page: 1,
          })}
          isLoading={false}
          defaultValue="PENDING"
          setTabValue={() => { }}
          setFilter={() => { }}
          onRefresh={() => {
            fetchModulesById(selectedRole?.id, {
              onSuccess: (data) => reset({ modules: data?.data || initialValues }),
            });
          }}
          startPoint={0}
          setStartPoint={() => { }}
          page={1}
          limit={50}
          setPage={() => { }}
          setLimit={() => { }}
          total={moduleData.length}
        />

        {!disableUpdates && <div className="mt-4 flex justify-end gap-2">
          {/* <Button variant="ghost" onClick={() => onClose && onClose()}>
          Cancel
        </Button> */}
          {/* console.log("ModuleAccessTable props.onClose:", onClose); */}

          <Button type="button" onClick={() => {
            console.log("Cancel clicked, onClose:", onClose);
            onClose?.();
          }}>
            Cancel
          </Button>

          <Button onClick={handleSubmit(onSaveModules)} disabled={isUpdating}>
            {isUpdating ? "Saving..." : "Save"}
          </Button>
        </div>}
      </FormProvider>
    );
  };

export default ModuleAccessTable;
