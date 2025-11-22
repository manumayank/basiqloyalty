

import moment from "moment";
import SwitchButton from "../../components/ui/Switch";
import { Badge } from "../../components/ui/Badge";
import { PhotoProvider, PhotoView } from "react-photo-view";

export const getColumns = ({
  type = "gift",
  handleStatusChange = () => {},
  setSelectedImage = () => {},
  limit,
  page,
  canEdit = false, 
} = {}) => {
  const commonColumns = [
    {
      accessorKey: "",
      header: "S.No.",
      cell: ({ row }) => row.index + 1 + (page > 1 ? limit * (page - 1) : 0),
    },
    {
      accessorKey: "gift_img",
      header: "Image",
      cell: ({ row }) =>
        row.original.gift_img ? (
          <PhotoProvider>
            <PhotoView src={row.original.gift_img}>
              <img src={row.original.gift_img} alt="ticket image" className="h-10 w-10 object-cover" />
            </PhotoView>
          </PhotoProvider>
        ) : "N/A",
    },
    {
      accessorKey: "date_created",
      header: "Date",
      filterType: "date",
      cell: ({ row }) => (
        <Badge variant="outline" className="text-muted-foreground">
          {moment(row.original.date_created).format("DD MMM YYYY, h:mm A")}
        </Badge>
      ),
    },
    {
      accessorKey: "title",
      header: "Title",
      filterType: "input",
      cell: ({ row }) => <span>{row.original.title}</span>,
    },
  ];

  const giftColumns = [
    {
      accessorKey: "gift_point",
      header: "Gift Value",
      cell: ({ row }) => <span>{row.original.gift_point} PT</span>,
    },
    {
      accessorKey: "item",
      header: "User Type",
      cell: ({ row }) => <span>{row.original.influencer_type?.toLowerCase() || "—"}</span>,
    },
  ];

  const cashColumns = [
    {
      accessorKey: "user_type",
      header: "User Type",
      cell: ({ row }) => <span>{row.original.user_type}</span>,
    },
    {
      accessorKey: "range_start",
      header: "Range Start",
      cell: ({ row }) => <span>{row.original.range_start} PT</span>,
    },
    {
      accessorKey: "range_end",
      header: "Range End",
      cell: ({ row }) => <span>{row.original.range_end} PT</span>,
    },
    {
      accessorKey: "per_point_value",
      header: "Per Point Value",
      cell: ({ row }) => <span>₹ {row.original.per_point_value}</span>,
    },
  ];

  const cols = [
    ...commonColumns,
    ...(type === "gift" ? giftColumns : cashColumns),
  ];

    if (canEdit) {
    cols.push({
      accessorKey: "status",
      header: "Action",
      cell: ({ row }) => (
        <SwitchButton
          checked={row.original.status === true}
          onChange={() => handleStatusChange(row.original)}
        />
      ),
    });
  }

  return cols;
};
