import { Card, Text } from "@nextui-org/react";
import React from "react";
import { Community } from "../icons/community";
import { Box } from "../styles/box";
import { Flex } from "../styles/flex";

interface CardBalance1Props {
  count: number; // Assuming count is of type number
}

export const CardBalance1: React.FC<CardBalance1Props> = ({ count }) => {
  return (
    <div className="bg-white text-black  ">
      <h1 className="text-2xl">Packages</h1>
    </div>

    // <Card
    //    css={{
    //       mw: '100%',
    //       bg: '$white',
    //       borderRadius: '$xl',
    //       px: '$6',
    //    }}
    // >
    //    <Card.Body css={{ py: '$14' }}>

    //       <Flex css={{ gap: '$6', py: '$4' }} align={'center'}>
    //          <Text
    //             span
    //             size={'$2xl'}
    //             css={{ color: 'Gray' }}
    //             weight={'semibold'}
    //          >
    //             {count}
    //          </Text>

    //       </Flex>
    //       <Flex css={{ gap: '$12' }} align={'center'}>
    //          <Box>
    //             <Text
    //                span
    //                size={'$xs'}
    //                css={{ color: '$green600' }}
    //                weight={'semibold'}
    //             >
    //                {'⭐'}
    //             </Text>
    //             <Text span css={{ color: '$white' }} size={'$xs'}>
    //                View All Packages
    //             </Text>
    //          </Box>
    //       </Flex>
    //    </Card.Body>
    // </Card>
  );
};
