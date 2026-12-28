import React, { useState } from "react";
import { Table } from "@nextui-org/react";
import { Box } from "../styles/box";
import Link from "next/link";
import { LandingPagetextWrap } from "../../utils/textWrap";
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import { Spinner } from "@material-tailwind/react";
interface LandingPage {
  _id: string;
  title: string;
  media: { url: string }[];
  header: string;
  slug: string;
}

interface TableWrapperProps {
  landingPages: LandingPage[];
}

const getSrno = (index: number | undefined) => {
  console.log("Index:", index);
  return typeof index === "number" && !isNaN(index) ? index + 1 : "";
};

const columns = [
  { uid: "srno", name: "Sr No" },
  { uid: "title", name: "Logo" },
  { uid: "mediaUrl", name: "Title" },
  { uid: "header", name: "Header" },
];

export const TableWrapper: React.FC<TableWrapperProps> = ({ landingPages }) => {
  const [searchTerm, setSearchTerm] = useState("");
  // const [currentPage, setCurrentPage] = useState(1);
  const [active, setActive] = useState(1);
  const [isLoading, setIsLoading] = useState(false)
  // const [loader, setLoader] = useState("");
  const itemsPerPage = 5;

  const filteredLandingPages = landingPages.filter((landingPage) =>
    landingPage.title.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const handleSearchTermChange = (newSearchTerm: any) => {
    setSearchTerm(newSearchTerm);
    setActive(1);
  };
  // if (!landingPages || landingPages.length === 0) {
  //   console.log("working");
  //   return <p>No landing pages available.</p>;
  // }


  // Calculate the start and end index for the current page
  const totalPages = Math.ceil(filteredLandingPages.length / itemsPerPage);

  // Calculate the start and end index for the current page
  const startIndex = (active - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;


  const next = () => {
    if (active === Math.ceil(landingPages.length / itemsPerPage)) return;
    setActive(active + 1);
  };

  const prev = () => {
    if (active === 1) return;
    setActive(active - 1);
  };
  const handleChange = (event : any, page :any) => {
    setActive(page); // Update the current page when pagination changes
  };



  return (
    <Box
      css={{
        "& .nextui-table-container": {
          boxShadow: "none",
          marginTop: "2%",
          fontSize: "$sm",
          borderRadius: "12px",
          border: "none",
        },
      }}
      className="w-full"
    >
      <div className="relative flex items-center mb-3">
        <div className="relative flex justify-end w-full">
          <input
            className="appearance-none bg-[#f9fafb] border border-[#e5e7eb] rounded-xl py-2 text-xs px-4 pr-9 text-gray-700 w-full sm:w-64 leading-tight focus:outline-none focus:border-[#4f46e5]"
            id="username"
            type="text"
            placeholder={searchTerm ? "" : "Search landing page..."}
            value={searchTerm}
            onChange={(e) => handleSearchTermChange(e.target.value)}
          />
          {searchTerm ? null : (
            <div className="absolute hidden right-3 top-0 md:flex items-center h-full text-gray-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="14"
                width="14"
                fill="currentColor"
                viewBox="0 0 512 512"
              >
                <path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z" />
              </svg>
            </div>
          )}
        </div>
      </div>
      {/* <Table
        aria-label="Example table with custom cells"
        css={{
          height: "auto",
          minWidth: "100%",
          boxShadow: "none",
          borderWidth: "1px",
          borderColor: "#c4c4c4",
           padding: "0",
          width: "100%",
          backgroundColor: "White",
          px: 0,
        }}
      >
        <Table.Header columns={columns} >
          {(column) => (
            <Table.Column
              key={column.uid}
              hideHeader={column.uid === "actions"}
              css={{
                fontSize: "14px",
                fontWeight: "300",
                borderRadius: "0px",
                textTransform: "capitalize",
                color:"#fff",
                backgroundColor:"#2f313a",
                width: column.uid === "columns" ? "10px" : "200px",
              }}
              align={column.uid === "actions" ? "center" : "start"}
            >
              {column.name}
            </Table.Column>
          )}
        </Table.Header>
        <Table.Body css={{ backgroundColor: "White" }} items={landingPages}>
          {filteredLandingPages &&
            filteredLandingPages.map(
              (landingPage, index) => (
                <Table.Row key={index}  >
                  <Table.Cell
                    css={{
                      display: "flex",
                      width: "40px",
                      alignItems: "center",
                    }}
                  >
                    <p>{index + 1}</p>
                  </Table.Cell>
                  <Table.Cell css={{ width: "400px" }}>
                    <Link href={`/${landingPage.slug}`}>
                      <img
                        src={landingPage.media[1] && landingPage.media[1].url}
                        className="h-12 "
                      />
                    </Link>
                  </Table.Cell>
                  <Table.Cell css={{ width: "400px", overflow: "hidden" }}>
                    <Link href={`/${landingPage.slug}`}>
                      {landingPage.title}
                    </Link>
                  </Table.Cell>
                  <Table.Cell css={{ width: "30px", overflow: "hidden" }}>
                    <Link href={`/${landingPage.slug}`}>
                      {LandingPagetextWrap(landingPage.header)}
                    </Link>
                  </Table.Cell>
                </Table.Row>
              )
            )}
        </Table.Body>
        <Table.Pagination
          noMargin
          align="end"
          rowsPerPage={8}
          onPageChange={(page) => setCurrentPage(page)}
          page={currentPage} 
        />
      </Table> */}
      <div className="relative overflow-x-auto rounded-xl border border-[#f1f5f9]">
        <table className="w-full text-xs text-left text-gray-600">
        <thead className="text-[11px] font-medium text-[#9ca3af] uppercase tracking-wider bg-[#f9fafb] border-b border-[#f1f5f9]">
            <tr>
              <th scope="col" className="px-4 py-3">
                Sr.No
              </th>
              <th scope="col" className="px-4 py-3">
                Logo
              </th>
              <th scope="col" className="px-4 py-3">
                Title
              </th>
              <th scope="col" className="px-4 py-3">
                Header
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredLandingPages && filteredLandingPages.length > 0 ? (
              filteredLandingPages.slice(startIndex, endIndex).map(
                (landingPage, index) => (
                  <tr key={index} className="bg-white border-b border-[#f1f5f9] last:border-b-0 hover:bg-[#f9fafb] transition-colors">
                    <td className="px-4 py-3 w-20 font-semibold text-gray-900">
                      <p>{startIndex + index + 1}</p>
                    </td>
                    <td className="px-4 py-3 w-36 overflow-hidden">
                      <img className="w-16 h-auto object-contain" src={landingPage.media[1] && landingPage.media[1].url} alt="Logo" />
                    </td>

                    <td className="px-4 py-3 font-medium text-gray-800">
                      <Link href={`/${landingPage.slug}`}>
                        {LandingPagetextWrap(landingPage.title)}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      <Link href={`/${landingPage.slug}`}>
                        {LandingPagetextWrap(landingPage.header)}
                      </Link>
                    </td>
                  </tr>
                )
              )
            ) : (
              <tr className="bg-white">
                <td
                  colSpan={4}
                  className="px-6 py-8 text-center text-xs text-gray-400"
                >
                  {isLoading === true ? (
                    <div className="flex justify-center items-center" />
                  ) : (
                    <h3>Landing Page Not Found</h3>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>

      </div>
      {/* <div className="flex items-center justify-end pt-3 gap-8">
        <button
          onClick={prev}
          disabled={active === 1}
          className="relative h-8 max-h-[32px] w-8 max-w-[32px] select-none rounded-sm  border-gray-900 text-center align-middle   text-xs font-medium uppercase text-gray-900 transition-all hover:opacity-75     disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
          type="button"
        >
          <span className="absolute transform -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
              aria-hidden="true"
              className="w-4 h-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
              ></path>
            </svg>
          </span>
        </button>
        <p className="block   text-base antialiased font-normal leading-relaxed text-gray-700">
          Page <strong className="text-gray-900">{active}</strong> of
          <strong className="text-gray-900 pl-2">{totalPages}</strong>
        </p>
        <button
          onClick={next}
          disabled={
            active >= Math.ceil(filteredLandingPages.length / itemsPerPage)
          }
          className="relative h-8 max-h-[32px] w-8 max-w-[32px] select-none rounded-sm  border-gray-900 text-center align-middle   text-xs font-medium uppercase text-gray-900 transition-all hover:opacity-75     disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
          type="button"
        >
          <span className="absolute transform -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
              aria-hidden="true"
              className="w-4 h-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
              ></path>
            </svg>
          </span>
        </button>
      </div> */}
      <div className="flex items-center justify-end pt-3 ">
        <Stack spacing={2}>
          <Pagination count={totalPages} page={active} // Controlled component: provide the current page
            onChange={handleChange} />
        </Stack>
      </div>
    </Box>
  );
};
