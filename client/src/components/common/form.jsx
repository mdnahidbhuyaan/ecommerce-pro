import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Textarea } from "../ui/textarea";

function CommonForm({
  formControls = [],
  formData = {},
  setFormData,
  onSubmit,
  buttonText,
  isBtnDisabled = false,
  isLoading = false,
}) {
  function renderInputsByComponentType(getControlItem) {
    const value = formData[getControlItem.name] ?? "";

    const inputClass =
      "h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:border-indigo-500 focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-indigo-500/10 transition-all duration-200";

    switch (getControlItem.componentType) {
      case "input":
        return (
          <Input
            className={inputClass}
            name={getControlItem.name}
            placeholder={getControlItem.placeholder}
            id={getControlItem.name}
            type={getControlItem.type}
            value={value}
            onChange={(event) =>
              setFormData((prev) => ({
                ...prev,
                [getControlItem.name]: event.target.value,
              }))
            }
            disabled={isLoading || getControlItem.disabled}
          />
        );

      case "select":
        return (
          <Select
            value={value}
            onValueChange={(selectedValue) =>
              setFormData((prev) => ({
                ...prev,
                [getControlItem.name]: selectedValue,
              }))
            }
            disabled={isLoading || getControlItem.disabled}
          >
            <SelectTrigger className={`${inputClass} [&>span]:text-slate-400`}>
              <SelectValue placeholder={getControlItem.label} />
            </SelectTrigger>

            <SelectContent>
              {getControlItem.options?.map((optionItem) => (
                <SelectItem key={optionItem.id} value={optionItem.id}>
                  {optionItem.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case "textarea":
        return (
          <Textarea
            className="min-h-28 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:border-indigo-500 focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-indigo-500/10 transition-all duration-200"
            name={getControlItem.name}
            placeholder={getControlItem.placeholder}
            id={getControlItem.id || getControlItem.name}
            value={value}
            onChange={(event) =>
              setFormData((prev) => ({
                ...prev,
                [getControlItem.name]: event.target.value,
              }))
            }
            disabled={isLoading || getControlItem.disabled}
          />
        );

      default:
        return (
          <Input
            className={inputClass}
            name={getControlItem.name}
            placeholder={getControlItem.placeholder}
            id={getControlItem.name}
            type={getControlItem.type}
            value={value}
            onChange={(event) =>
              setFormData((prev) => ({
                ...prev,
                [getControlItem.name]: event.target.value,
              }))
            }
            disabled={isLoading || getControlItem.disabled}
          />
        );
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className="flex flex-col gap-5">
        {formControls.map((controlItem) => (
          <div className="grid w-full gap-2" key={controlItem.name}>
            <Label
              htmlFor={controlItem.name}
              className="text-sm font-semibold text-slate-700"
            >
              {controlItem.label}
            </Label>

            {renderInputsByComponentType(controlItem)}
          </div>
        ))}
      </div>

      <Button
        disabled={isBtnDisabled || isLoading}
        type="submit"
        className="mt-7 h-12 w-full rounded-sm bg-violet-600 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all duration-300 hover:bg-violet-700 hover:shadow-violet-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? "Updating..." : buttonText || "Submit"}
      </Button>
    </form>
  );
}

export default CommonForm;
