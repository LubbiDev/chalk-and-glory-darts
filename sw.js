// Install complete game versions. An interrupted release must never replace
// a working copy. Isolate caches by path for shared static-hosting origins.
const CACHE_VERSION = 'v176';
const CACHE_TAG = 'v=176';
const scope = new URL(self.registration.scope);
const prefix = 'chalk-glory:'+scope.pathname+':';
const CACHE_NAME = prefix+CACHE_VERSION;

// Publishing adds hashes of the final files. A raw checkout also runs
// directly and checks versioned imports without requiring a build.
const coreHashes={"assets/analysis.css":"3ae61ba66ee8914217b5924339d8acad1cdf5459d42a25b53a5adfe64533fe8e","assets/apple-touch-icon.png":"11cb023d7e3989ad3aa86b3322047af12fed2cbabc1ab687942dc96362c695c6","assets/broadcast.css":"60ba5af7bb31fee965454e5fbad06cdabb420c3633237deee88dad2ee149b3f6","assets/cabinet.css":"bb871f3c385a17a942902a58e0c81466ccb32170511e31b957ec2730f10353c3","assets/calendar.css":"2c04756923010d275788857fbe175367d52af9c99ad0b181e2117f52d447fd31","assets/case.css":"3617a92c8716eeb7b70f2f13ea4ee5e12bc05972db954c6436c42414b3c155c7","assets/cast/bev_hype.webp":"d068afc2ec6009257ad196dac24efe01503c76cf1c8258d4055d59f9c9445289","assets/cast/bev_neutral.webp":"fb6cbc3eb7306f7f82e69a7cc9d13ef072e25db6dbfcfacd14db8e6550616d9f","assets/cast/bev_proud.webp":"91ce1ec12dff7b7280d76a1617d41630cf9f526e99280bc1dd6ec0cd2a1d27e3","assets/cast/bev_tease.webp":"b6f7956297a4724b9bdfae5de827cb72857e19cc0f74c16d96fbf1e9672596ae","assets/cast/kev_hype.webp":"088771932b9dd2622702839f71d35e63d9292b3bcc17e4c741c044ea885c8c21","assets/cast/kev_neutral.webp":"576e8f7879f6ab7ade48ab583382c1e0697575dfe664218d13c6d4fc754671ba","assets/cast/kev_proud.webp":"ed80e03dbb78b1ecc8c666a86d93175df86cc076558ef927450df22b3611326d","assets/cast/kev_tease.webp":"f3b96c95fa4c03debefc85bfbd78c2ae5174265b4dc067b35f082e3014323507","assets/cast/trev_hype.webp":"f605f9075637e92bb3823f27e2b2d9d19083030af9ac99e6347185e379184900","assets/cast/trev_neutral.webp":"41342e331f8482b9a0f27154c19339ec729e78304ddffe4dc80109693935942b","assets/cast/trev_proud.webp":"4f4c280523b6953f92bf8635798cbd25823bd881eab92279f2fbef91701b3919","assets/cast/trev_tease.webp":"415ff9db7a2322cd7b9ed0561b436666f46ace35bb35f4e0ecfcfcb909ba5195","assets/chalk-duel.css":"0b6a8b51c4eae2ce570b7f834432e28c41822bc0be434b5b1001f3efd968ab3b","assets/checks.css":"6e9a066f5b780cb85699742eb77dbbe562e271c0706b905da2b4274f45a53501","assets/club.css":"dcfb6aa8e100dd55edf45fd4b336ede344d7d26e69a47d1d2415a5c4e9bd1348","assets/coach.css":"64ec4ca09f07fa80d16e733514f54ba5ccd23032924cc33bc2009c4707559867","assets/coaching/three-throws.mp4":"797026167b73be7213078afe6d45c24be74d8f6d5b39f5d4b45e78868e4d3e1e","assets/commentary.css":"e54bfd8962d42e695066b6f13417d8592250cff5536303d7b2eee19ac246bf12","assets/drill-phone.css":"e60c55a30f71ef5be5c678cea5dc0f4986b8de3f2bc68b092a5cca952f74011f","assets/exhibition/ada.webp":"f83730271d0f26ef2a292df3762c713c85b3eb8d8b29e8c744142994c91f99b1","assets/exhibition/alf.webp":"501456a9c41ea4a96eb643335ad664e5a5f1e1433b0d576fa64585b1a3e18153","assets/exhibition/basil.webp":"6fe67276f9bc28bbdb1aba12d7125e5abe6a62c9dd3c7bb0345884e19c8cd722","assets/exhibition/brock.webp":"c1a85343f83fa7b4dd1c73a5fda076010f802bc2977c24f8d843c5785390c81b","assets/exhibition/chip.webp":"8b1c5be14de33c2553f7491b0204d95f0d4fa0c49fe5faae109272a07477605d","assets/exhibition/dino.webp":"0306ea004fcd2ce2c81fd4d12a30e8f7ca2c21b1040d580704098081391e43c2","assets/exhibition/dot.webp":"6e6d5465d126cd81f2e6813a507188de8ad13e9f90a0b4b662ecba6d4305c96b","assets/exhibition/eli.webp":"bd61dd59e43f5675b7da1331c4857a32ebcb488bf3dc2534408461897d43d194","assets/exhibition/ezra.webp":"299db7f783e6b81a32c05f41cca142d65dc6057ba81d78e5cc58c7402822c831","assets/exhibition/flash.webp":"720d8c6367ef3c5de657a1e5882dca98dc42645ce073c9f09f3db9661402bffc","assets/exhibition/flo.webp":"d7c347387c260ebc25107a574061cc805712b815836be4ac9283896a721b2ae0","assets/exhibition/frank.webp":"a48091bc67694e93a03e22f27c277ae037fc942d76e9396a7413de4bbae0ccc1","assets/exhibition/gauge.webp":"729bca17f78feb7a0122284b42ed5917cdfb8638a8c7774243e3e51a861210bd","assets/exhibition/gus.webp":"359a1efb4478afcdc119d5b2523757b5be3ffe8cdc1e986445f7df06d4426ccb","assets/exhibition/ice.webp":"d56be82461c65f601d74cba7c62d57171e666b3e3be4654244fa7310e6887bd6","assets/exhibition/ida.webp":"6dabfa58f328ceea06f3f8bfec1ab39e9bdd203ede252b6c94d62e780bb65877","assets/exhibition/ivy.webp":"66d1e82377e2f177ddb88f6580e1d039425ae663eb46c87d3c0d6b366401816e","assets/exhibition/joy.webp":"08e2c08123bfaa0a7b5320c616df12d0f68794a0bd10b13bc844a162d13d6d59","assets/exhibition/kit.webp":"2230240bc69dc4a01d211dd692f272ccd5b0e12e8a1372845f899e8892f9b023","assets/exhibition/len.webp":"05a2c3314de4998ddb4080fe7b61b668e3f0704e49379120cb8090f7191990cc","assets/exhibition/lex.webp":"ae607175f174ee06aeb26a289e536fcbf0ebb920029e8f3debf96c4b195ef850","assets/exhibition/marge.webp":"f915c67f1fb0a87b3defa9fc80989b2e7197a408fc475983ea60246ccf7be9b6","assets/exhibition/mo.webp":"2236c6f17feb0ca1803570466894726564d4c741ff0a6f027b776e3cf38c21c5","assets/exhibition/nell.webp":"982fc4dbe161fed229e4fd2200db8a958e014eb126ace62920d5b5228e278205","assets/exhibition/nora.webp":"5d19a870a48eec0aab7023e1f5c19af8c1d5bf849632240ec8e8210d7d170a12","assets/exhibition/pat.webp":"f1c9650cc65e0f577443f0caf1f46e8d13affeb9762ce55f1aae9d83dd677f44","assets/exhibition/pearl.webp":"9c3777af8f98a115cc0b5996107256a00ed173a2b7ca7f113319cb5596a92c3f","assets/exhibition/pip.webp":"682cc0c3fd83aaca32a3947a74a78addf0354205dbeb776d4382425f1ccfdbd0","assets/exhibition/raf.webp":"d7e1ab59428dd00341c22054baf72103a37b5c5a5ecce535b807b0e511609607","assets/exhibition/reg.webp":"f55299f6d49f0215f51fc987c80fcc084cad818489c0831ba3cf846bb757648b","assets/exhibition/remy.webp":"7b59fc6db68f88eb86abdd6a42c53a9be5a5cd54f6a2a4ce6d1873712c2c3808","assets/exhibition/rhea.webp":"109632f4d68f8c9d519b909033abf94574701ad060a4ea705bf762b91963e443","assets/exhibition/riff.webp":"39ef4ab0f36901f9eaeabbdbffdee54000a42f4667dbc53a8ae7c2a158c122c2","assets/exhibition/rory.webp":"af49561e89230d6291b0afba05220d70f3eb1add4e4a56fb79920dd61b5ab947","assets/exhibition/sal.webp":"57e7f2d4f1114019675c05dad5dca41916f54683326aaa9d3fbcf94f34f6a6a9","assets/exhibition/sid.webp":"368ab6806e5dc9ded7e0e89550edb113bba013de8cd2c1ca68a9778a9fc801d9","assets/exhibition/silk.webp":"eab647766d327abf2f4f474b155589304905d90bb30313981bfdf8383be08d7c","assets/exhibition/stan.webp":"d2a00ae0ec951a68a0d1b14fdef5bc87b80edc79b4fa71e59d2472dcf7af6eb5","assets/exhibition/tess.webp":"2ec6d14ecce0067e7c761ab1df2529f8d28bc431067b7ad5441baf8ac460096f","assets/exhibition/vera.webp":"ad5e0486ef6377ff0690a35b4e15a30d60712dd9b08a1b52732544eb6bb262aa","assets/exhibition/vito.webp":"a48a89c6cbf901304ba3a6e216b43c35bdc8bf58df2811de6649283f958544ea","assets/exhibition/zap.webp":"1836b077c2574868116d295353d5f86ad8017f94898873b4ad23ec81eba22d1a","assets/favicon.svg":"e26715a989a50206b8c28c0581577c686ebc8355cf0f09d86701a124dcba4798","assets/film-room.css":"0c6ca384f2184ae12ebc841a1a1734fa35e8c93780f1b5d9de3840f185a2a7f1","assets/finish-class.css":"6f46ffaedfe89fdddf6a4419189f4b9b1b66de8d60a1e4d4da87155dffe5f278","assets/finish.css":"b2b852d629790921c0a8c705091c505d1fa80d65d919efe0b16ef2d02d91f293","assets/first-visit.css":"eb05c76b77f671085dfa4de4723faccd812c48c30d9f36aea4f1435aa866fb96","assets/foyer.css":"78eaec30151896ee068dcbf393909d26739d16ad74088980b6ab43ef49a9ea59","assets/gear.css":"054f645d31111bb2477da1379793073b06cfa286443117fe61fbc1c08b443ec6","assets/hold.css":"3d7fc05f93e3db74b9b9b9683306591f4fecda59edc4fe1e31cceb09dc3a5ca8","assets/home-board.css":"f06d5b3444e90dc8d95d56606bf7e396fa07ef9ad852f3ad45bf6044672dd6c7","assets/home-spot.css":"d72d14a036752714c0dbd89252267632491fd165b7327e8c78a1a6e2db15bb8e","assets/icon-192.png":"96a6f19c7c75d4eff08854aa49740e251ad110b52111ee9d1b3631eda122d043","assets/icon-512.png":"0a1f555788278afee5da29964116f9c3b8b749d11ddf1c7bdc3dfe4d7203f68c","assets/lie.css":"a300d8b57f0a07e7793ff81347b569dd3fea35ada5fa6acc782e7c65374549a1","assets/locker.css":"98d2740908ea689c0a9796e8008d97af3be655bd0a52026be871482680e47b8a","assets/match.css":"8409cede402cd719ae22f41df643184709b2e19935ae64f9c925ce6b078a5524","assets/matchroom.css":"efe0da751e67293179884cc8f2a0682c7b28046bac2174f65048ae4dd81a168e","assets/matchroom/anton.woff2":"d0fa07ff63dd60cbc0e2f58e29c802dca2a5ae0276c999f59c6111ab7bbaec3b","assets/matchroom/arena.webp":"45ab1d864d1e5fde2bd5305b345297022986b5bd160d10034c9f7dc66530037b","assets/matchroom/ballroom.webp":"64088942b784e5b7c4b23e38750d480f2abd8b307d4fc39ea10af3cfe7a66d75","assets/matchroom/barlow-condensed.woff2":"3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8","assets/matchroom/blackpool.webp":"f5ce47fe14b554c22099afcee5d2ecc33ef62c86e963ac3580a9fc3db7ea8bd0","assets/matchroom/boards.webp":"b8265c2e5388ea5014eab086a49e621dbf8abebf37305ae3532d79525c5d2852","assets/matchroom/booth/gallery.webp":"358ce84c73eda9726e531adc0697a63e8a2617605749ae4493f8879c83f0d215","assets/matchroom/booth/pair.webp":"77c59b18b76d6bf70c6e4136b96aa9c39466b0298a2e0b22e196e1e087cb2faa","assets/matchroom/case.webp":"42cded46b4772c623130321386cb60faa0695c62b1bb3b6e64ca0139c61acb2a","assets/matchroom/caveat.woff2":"891951df5e8b5b0f0bc760d31375405e795c666b5add70437de12d4a6482b33f","assets/matchroom/club.webp":"a77ad27539b57542e7941703a8d6fc98c18ecc1c0261b839ab5fb15c0269d734","assets/matchroom/coast.webp":"69917fd510a4fa1b1c0c98a361705d9624267f03bf809b02e2ea204e88bab9aa","assets/matchroom/copper.webp":"804cfa7bd00580958f4792f366bbe6dbdbae85a2aa46e9b5f9a75abb8790a0ad","assets/matchroom/entrance.webp":"b21c88271dff77161f92ffd105cee1329ca17f78a9dbc141d59cc9e931a70139","assets/matchroom/europe.webp":"a821110403d96275bca4285c9f6d4a792a8822f8089132fbb343c87867ebb498","assets/matchroom/film-comeback.webp":"9beb5f63ac6834af86c728f10a72a55494b8a3d743c9f6b05faf96f31b443c9b","assets/matchroom/film-nine.webp":"b498c12a1465762c5f5819fc8565fec677d8ec5be9fbf69802abe44d7b03b355","assets/matchroom/film-wire.webp":"74e9de25f9c576fdfaf7504f4c194c21144962b48b376005fdac0f72b2efa6ae","assets/matchroom/flight.webp":"49b13d29dd1a9afe21f219f11a9e45207669c7e8bc8bc364b1d489ca56535c8b","assets/matchroom/fraunces.woff2":"0c1f61f79bbc1ee1676e9e84cc062066b4ec64ed48d29b9a18526da5aeab245b","assets/matchroom/gallery.webp":"71a97bf3f34f7e8352219e656c01fae16bfac2c8910ad9ae98c50f4cab437c54","assets/matchroom/grandstand.webp":"c3f71ff826d37419e2db9e6226d1a2244c4e3ed54751c4d1aea7938158ee8403","assets/matchroom/home.webp":"af3232b0b96920df43c63df22931165a92355f639f959f41963f668f69e9cb25","assets/matchroom/honours.webp":"7a5d040ade73a16196148cba2292ccfdfe53a326eaaf85550eeec3702a4a8890","assets/matchroom/jetbrains-mono.woff2":"18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e","assets/matchroom/league.webp":"294f3f14666f9caaf47a325c6244a233d085ad12226be0222afbd21fb1560e35","assets/matchroom/manrope.woff2":"8c2def024c1bf31aacf3624ae3c4d701269b4ec3dc765c04830839f0d36b2d9e","assets/matchroom/marquee.webp":"9c59f241a2a65049d4faad37f348a952af305dab7312279d124cdd0de36aa4ab","assets/matchroom/masters.webp":"31151940e0b3de8e0463e65330c1725b86c6d33fa156f20926dbd9f215044855","assets/matchroom/medals.webp":"79eaf95d3d23521e6fb51791393b78b474583895b472a8ae49b6c9cb2e5e1731","assets/matchroom/palace.webp":"f6c1a4a5dc66cb9b3beedc59297dba40f693a547bdd19aff6cf3109d5a1995fc","assets/matchroom/pavilion.webp":"d1aaf86b47af1480ae881f49b3b6349e31694f583cea5799922a5ecf7a4805ac","assets/matchroom/podium.webp":"31ec83d6d7c06d429b8afbc66f49104a053547a1354b4c464905f0c6f4c836af","assets/matchroom/showtime.webp":"12b35fcacd114b7d35cfeba8784b33e762f0528a9f302c7cec63d709c7073878","assets/matchroom/skytower.webp":"20e6c1f62fa134772da96e6ed4811d20bb7bbb871bfd1f1aaf0d20f73e4d6dd5","assets/matchroom/snug.webp":"0cbd7b3e0150a4f503a31c2c72f3e1cf6b38974c610ff8f1c84bd22e59c51aa0","assets/matchroom/social.webp":"48d913a93e49b600be900942781db40626be8b185d45fabb16d2ff8aacc9e2e8","assets/matchroom/spares.webp":"7b8bba4def9029bae9a3b83cec1e74fc3bd75e7d81fe0eacc8bcbd4d9064043e","assets/matchroom/sunday.webp":"cf84bdc1687d3930e2f05e29637fec28bf2ddce35aa4902309ea9aa3dc7cfb1a","assets/matchroom/terrace.mp3":"e50ca0ae765715dee84100b55895ceddcd77741c32c10610f20b162973c5caf2","assets/matchroom/tokyo.webp":"d2537c74b4660ef8a964fb74d899ad231f63d0fa8f1b3b59b2d505dbbaa7a36a","assets/matchroom/tour.webp":"72ebd2ebab0f5f8c3df1fe632779fe319fa4c66df3dcc58ba50ac00292365be1","assets/matchroom/trophy.webp":"56226ce4c60e86c19db65c62e3cd5553fb6f9296b106c1e679b6c255bf255d4e","assets/matchroom/vegas.webp":"6de02144579811b612cfb068fd56efbbef2f5049c0a91314177149b8a4646b0e","assets/matchroom/walnut.webp":"133237ecea40688500d6b1382f93bd7d236a9a5ed0261d422769215d5256b8ec","assets/music/a1_east_end_rhodes.mp3":"2912fa9f7f01dc644b1b45e42b5ceadef72a69fcd8813eb68a61f1229f219fc8","assets/music/a2_velvet_b3_soul.mp3":"4e90ff6f7d3f2086bda92dfa616ca38792387c8752f8c406e7ea0a5928d2b8cc","assets/music/ambience/crowd.mp3":"f84daa9f8b206b66032ff58776f04cc16e6e8d0a8ce0b5d15d94a9a6af8533ed","assets/music/ambience/pub_ally_pally.mp3":"637f6099e59b4a641dd425fca1232a9d0e1621fb6bd7efa9e636596225c26f46","assets/music/ambience/pub_boozer.mp3":"e9c2d11ea452a4e9652eaa402d817e8d540217fad7f51da9e7dc886fbfc71d7e","assets/music/ambience/pub_league.mp3":"c9cdd95de0fcc8b3ac133bf0dc3eb16b8039e2637c736ccff75ce6d4a16ba859","assets/music/ambience/pub_sunday.mp3":"fe4394c58237ff8f68e60943003638f609739816825b49dddc5834dd97ff1d21","assets/music/b1_sunday_acoustic.mp3":"49742feabd4507a03af8d17d5367850821380fce2f05080f6fced80c02b9414b","assets/music/b2_mile_end_twotone.mp3":"499ddf222c8ec4a66c8b412745cd7b52e24eb65ce5dde4c37e1ed0c66e8152a4","assets/music/c1_velvet_80s_juke.mp3":"6cf0dfc33dbca0ef8c8fcc20a1606b45c206ef0177461dd401c78de6edc0a614","assets/music/c2_ally_pally_walkon.mp3":"b03dba7100ac07583c363bd02fc026c313031e8b5a591d035e47726bbe4f7653","assets/navigation.css":"bc078c5f624b359cffd687889d0f15c3f9a6741cd712892374ec8b2ca9eba308","assets/nights.css":"d7e5917531589f5dd9a77293e7ca25028088096ea08db84b980d9e966b0056f1","assets/oche-view.css":"83f923f2e66347ee780087815f787fc0da92befe9379ef0785e5c1a1b75cb8b3","assets/oche.css":"87cccb45c0e36e8496cd4e828f0f9dea42f9f58ac2fe90ce2c1db7a0d7597aac","assets/pad.css":"fcf7a7a000500d1cfb16f2c3282068294d63067ed6b77e783549f5026dd5c865","assets/play-miss.css":"06c4f376cebf5f4bda6e265ff1f58a5ac2202dade3e597b7af2df18632ce25a1","assets/players.css":"505549f40de9dc94df67c528cccea60fb490387fe61ae4dade2420c362aad77a","assets/players/dot.webp":"9f40902b35cd3b47b31ef70fec7141324dcb648cba99a4cb2f1eb6c2f9216c14","assets/players/lineup-01.webp":"423017db692acf1f3701ff4fd174d22c417d8a20979007b9e6816880023ab19b","assets/players/lineup-02.webp":"2b20920d0221e3fdee0bb499ee6b3931d32e0dd248e67c7fb4796396fbf19356","assets/players/lineup-03.webp":"da12404f5be42b2f2c41758cd16c81bc7cf311b56719784506e7c7a78352f206","assets/players/lineup-04.webp":"8e337f62b8e45864e2a269076fb50890bf768d98b91a0721b1019e3aae725983","assets/players/lineup-05.webp":"da27b488acac6ecc60eeb7f6f0662751306bc7d5900e141126251e0c10e64248","assets/players/lineup-06.webp":"c2e7bc04d93a2729ddd1c461dba06962b360025d35bcccc9605c2a4f376dae06","assets/players/lineup-07.webp":"e3d6217e06279eeb31f18399d2b28b6b77ac0dfcad970a635b3b00299a9f90fa","assets/players/lineup-08.webp":"71747bdd5921de1d5df2f73b1fb94f53e8c33f7b289c02639222e26cdee13e1b","assets/players/lineup-09.webp":"aa2478b37908144b932eb6778a3b5aca0dd12b93e2fd1983e216b300e69c0c5c","assets/players/lineup-10.webp":"41b3141d1efc68ac798bbbc67a699dd265bef2ac25aaf2668af600556553833f","assets/players/lineup-11.webp":"53a0ef4c5cd29fe9a65746b98aa0e365eec921e4f4885102519c1db2442210a0","assets/pocket.css":"620f4ac92c91d00d21d6ab5745bf84de69d3060d130b4bbfced9f6b7fd3f09ab","assets/range.css":"95cd1aa282596ae4e043328e5430a345b48635122543c276f4cb9668b996efb6","assets/rivals/big_dave.webp":"1f712abceb24cc8a12d5d32bd24edc862fa31ef265deef5c8239294db5357041","assets/rivals/nervy_nigel.webp":"04c1944c2750b55be572bcb3e509783e16ad989eb34ec99b2e1b018d7f0987af","assets/rivals/pub_shark.webp":"7096d8a5679ed48e45ad683a57988684fecb9805b0ffb00dfddcffcd367a8bc0","assets/rivals/steady_eddie.webp":"fe8a913b5c50d09910bd4bb0d0a5fc9a0aee93dce6589920cdd899f3350b5d76","assets/rivals/treble_hunter.webp":"05efdee9ea1db6b493c386043ecbbbd5d48bb528a7c71d07d4e1f13585c67dd4","assets/route-book.css":"e2ac621730b46ddd7f45b8f666f3d90a110026411de2c8385ce8343ed6041c31","assets/scorer.css":"8e3eddaf4db0c5ad49c15a80eb936fedc3b5f36a52ecc8c68e1803ec8603227e","assets/scouting.css":"2cf6910e46094e360f904336520125c353860a60c30fabac606e1676dc1a6def","assets/season.css":"92a790733da93a7dd4345e91b0e5e0b1501e50792edbc0b0602c98c7b4d2bd7a","assets/stance.css":"bdaa30454f02930b7f88a02abca6d89f08d322265232fd338bc31a523752a85e","assets/tour.css":"8755fc63e261772e715bd450c99369963f8fb1687343b7b3e6891be380399908","assets/treble-table.css":"b8b4dcb5627ff8a563eabcbc3dfa3c28a4674f28fc5426c88901fe198d2bbe53","assets/twenty.css":"a290f2260380b8a6d3d01b3ea384e9bcbbff610ec063a023bf7a49b20a65229d","assets/voice-digests.json":"be935a1f3163f8febe1e9a606998dc642c3c8da4ecdc3ea72fac8d4eb439816e","assets/walk.css":"edb2eb179cb7e084b1f368f3d5bd1d629acec563aaa51313e5a3de1521c9bcb2","assets/wire-call.css":"9f1c0c9661d6b12972bdef1e9d806fe63049bf01694be2a0056b13e4414efcf1","manifest.webmanifest":"4addd9637aee13d356aae333cb70faabcde692f2b8e151c06799e7b8e632221e","src/audio/broadcast.mjs":"674f3f8e227b5425cfa76313b2ca5747304ddfc6d1176556250173981e43635d","src/audio/mix.mjs":"3b353a348d7205777cc183859d1152816698b4b866eeeb4c85f5149f8c0e269d","src/audio/room.mjs":"b2c6cee518f17a039cf254ce84c076986874b3778cb58644cc5773de364f7736","src/audio/voices.mjs":"90e1cd6d48e38e58f2819b03045c56a894f2cbefefdd5e9dc94ceda3d9d1aa10","src/bots.mjs":"96cddd5114760fb7d37f60eb5362fcc2c2b71f48d057ed456dc9e64b9aba981c","src/engine.mjs":"5f30393a7978432a7f7cce6f6ea135aad89e8a5253b8f2267b962d32cbc46c24","src/game/academy.mjs":"dd1f8834e7f11db9c4d39e4b4df6e6b918ff6cc6107d17bca6cd3ad19b2400d0","src/game/actions.mjs":"2b74dfbf11dcaceb764985f0ee94e7b728611b86024eb49d68295b3864d0089c","src/game/black-white.mjs":"1db20af6cb4f05d0411091d5f48e1592679a13a023ca8118676864d351e43a52","src/game/board-advice.mjs":"69616ab0ed10a605aa9a206cfd7aef1f70fdcb21bcd4b04c6573e2187e69914a","src/game/board-five.mjs":"57acacddfbdcf1b00be5f0144f25d13fda0fe6723187df155380ab705a5ab461","src/game/board-handoff.mjs":"a6c2708b4fbf544b8e770b756ca84b230f1469eebe7084898efe5233a77341eb","src/game/board-routines.mjs":"d726a887090f03fad4310f192ab1a8d37ea3893f42a75cf04c455b507ee4eca9","src/game/board-tracker.mjs":"a7c2f005170c76873615e7a2b486670716d432c47d96d59396a4f23a932201f1","src/game/calls.mjs":"53e6fc6b9f72f90db0f16d654b8c6ec2dd53c53de5323827a6569c734af129e8","src/game/campaign.mjs":"19438d5d689a6fad1414e7737428b059f54db814fb44345f601ccf5f1d521e57","src/game/chalk-duel.mjs":"81bb3bc9ea9ef0f2e21f95cb0af32711a13977c0d9427fefaf58f170ba91a6fe","src/game/chase.mjs":"2e3a4691a1f26c6e492e84eaef479f053a4a2b91f1147220315daf716629df3c","src/game/circuit.mjs":"ff9f7e0ee46ab5547be92d2911eb7000d4d1cc2247034e290ca617b5fa739b60","src/game/closing-beds.mjs":"bb3f1fc06fb486026c3437b925271113ad3b4e1eb88eb1e714cd0d8ee5eb23f3","src/game/coach-routines.mjs":"e7f609c270ea2c19da30c7294efab52ae887ca75b29b63383f143f5da20eb08c","src/game/coach-tape.mjs":"d6b0643ac257af23517cfedc1489a4e1304d5aac68f0aa6927422dc79f773bdd","src/game/comeback.mjs":"d2ec65bae07955aef95eb0b9d11d1c088f790b60826cd2a46e0f1cbc5e367e12","src/game/commentary.mjs":"3c29d12fc42a1be2b0ddb82a8d691be27993325ff714d4cb8e8f3e8ff6eabdb4","src/game/config.mjs":"21b97870c84a20823ca253520c59a7b6367c6d352f2ee09636223c732494cb68","src/game/delivery.mjs":"7f974f18d947eea3d3d8f5aa5873e513a9260ef2a6ce4364abce497e5ca9d16f","src/game/draws.mjs":"79708fe6a69e060f05db5c466950449809ca0b12ebf961b76131e2d818979676","src/game/drill-book.mjs":"bfca31af1f5b6530173804dcd88cb999e2dfc24499228e51a828a67962b1c6ef","src/game/drill-checkout.mjs":"3cede330f8cccfecffd1e5620f17309e3a5b6ce82c9dd9a5dea30221d0009671","src/game/drill-clock.mjs":"c3e8be7ee0ae4adbb6605e6bf4d9dba044f5739b2637e0439a25c42b7b3e8ab9","src/game/drill-courses.mjs":"4f6c0ba515ed8be4f1335a65d9e21e2be6878449d2afc06105b7db394e500c32","src/game/drill-doubles.mjs":"621f6c00aa8c23c5d19b98951febb7ba5a8c72bb93f274a0e6bcc32359c0129e","src/game/drill-events.mjs":"6621c4d94f125cf275acb27770f0e1f4d08dc2ce2585db33870da34a6ad0ce56","src/game/drill-finish.mjs":"0087ffc4b8e89918da8b82f6538ebc6fd86523f5d71406126c914182644e4914","src/game/drill-grid.mjs":"0595a9270dc15ff94450f52aa1e483f3d7a9a82a66eaa004bbf40ea8a937057f","src/game/drill-library.mjs":"71514aa1cd9c8392100fe06cd10521a6efdbf48ecfb0da5de30feb3d5d107980","src/game/drill-metrics.mjs":"e184d29dca98bba12696899fdf46e3b79c5452468d4c61dbd2020b3c6b0321dd","src/game/drill-partner.mjs":"6120284139432d359bc00c6b463b94ed0f5f8e238f787dca0060a76da7fa4151","src/game/drill-routes.mjs":"18632e9b77e7c3dd04f46fb7dd26914396c56909e3647305cb0d94f47ccb9a9a","src/game/drill-save.mjs":"4bad7431ebdd87a3cd09a5c99468fad155f271dd543474726b8733a47c9c386c","src/game/drill-scoring.mjs":"fb13f042680d107f487dde85f7c69f180824c5e08d15deef67d7c71dc6e0a4ba","src/game/drill-session.mjs":"b186e62c25ac9eccc7dbca951bcfdcc9b25c915394e146cf4540b276c0c61998","src/game/entry.mjs":"75e643eee23eed197e1293068788d66bed5e0a68167da946fba45172b30f3abe","src/game/exhibition.mjs":"93d87d2f51dd2da6e73da0afd4a64beb38872c608083f9839e06e442ca4fd19c","src/game/festival.mjs":"2ae4c4f6a0dc55b895d7fcdb09529811351b077e238ccbd731b1a3a58e9284c6","src/game/field.mjs":"fc8b715952bd61ac7bd2182e6bc749ee5b67d9799cc816ec0ab0b5c720ea7999","src/game/film-geometry.mjs":"4dbebb44b6ba99acc8d1b06d72fd551e8a1bdbc5d4e8cf5895c21d4e195e8f78","src/game/film.mjs":"7c5a48e0fbbd06161d4593b24d21783d0f80a9b636ec10967aa9b64c8780bf93","src/game/finish-course.mjs":"8a143390fda60e3fdd65405df2bbb21cf07cb837b61a7be9a54dd95ed0a45218","src/game/finish-progress.mjs":"7e879f660b9fbc8873c76860a0a5c218f374c7f84aefe8faf1f9cdf15cc112a0","src/game/first-visit.mjs":"977a12e3d4e594a55146fe2b68d4095e38fec7468da357e0823ec100f5bdd894","src/game/five-note.mjs":"95781cc73d7768afcd00b89d69903f24d18003b82d2ee7958476040df4f09aef","src/game/footwork.mjs":"a155e4d2859bb3394911942e139cdfc2d6b5ac79476f9073b35278ffcb7a2797","src/game/form-book.mjs":"21b9faa13c6a2bb4a55f34ec334caa8b18c11e6d6d56da9f2fb07163dbf18cff","src/game/free-throw.mjs":"24d00c5ae95f75556db55fa575d99f96d70f5924f1d5aa780e7dbd95a54ee5dd","src/game/gestures.mjs":"60b94602a12eebe4ed302e4587facf14c61e613c6920da6bddfc8e8e0a4ba7a1","src/game/grouping.mjs":"9e8db0da26c5cb45dabb25f064d2aabda34e17f49347a90c5194c200dce903da","src/game/hold.mjs":"7deb7ad9c93000163edbf5e8f65abbdfe8aad21f7470daef38e9c891b81e9626","src/game/home-bot.mjs":"84f8e3b0d44a671a255420fe681f2a3e3efc9f1a78f8b5e8468b3055f313f2ac","src/game/home-mark.mjs":"51b19c6503b4a288f334e72f9afd38f17c9f671e323ac9b39aef809d4ae2b398","src/game/home-save.mjs":"a918105ed464fcedf3ea3a8b65bacafbc9baeef1b26d2fb4d43d74dd23b1a086","src/game/houses.mjs":"bd16312e926793800046f567db668ca230d1caeb498f121fd88d846788218ec0","src/game/interval.mjs":"ebe03b66c388182465a665f31d4866f0816b7cfab6e86aceefd3e0fd4b3dc864","src/game/last-dart.mjs":"311e7008699c15dac095df8360626c69c3b4241c6fe603277d573852dbbbdb57","src/game/lessons.mjs":"52e105902dca8612abb0aa5883f7fc7896acf37554854fca145daea365108b31","src/game/lie.mjs":"40bf73df5c10d3dbff8b3eb7ff8ec397aeb6f461772f11155c7c7b9569378de8","src/game/lingo.mjs":"9234fdef2d4e3fe571f212e5fc57ddfe16d95c43a2e2ec47530d60244ac6ccb6","src/game/locker.mjs":"3bd385825c06f11ee42eb3ebdd4fad7ea31884eb930e1a821ae6e6bcc3b15880","src/game/markers.mjs":"6236af03bb1101d4a0b28ed70876071ea0d223d5e9600f1b43125df2679c2477","src/game/mastery.mjs":"8eaea4728a163ca703b9804e56fb7f43e0fa1f4a2dec723ea958ca46a1b7d83b","src/game/match-routine.mjs":"a8a1f89637233ae407d5e705f6f8738a10b71e31ac19f3f84d4a3c7f64409e20","src/game/nearest.mjs":"1f81dce167cbbe82ddccb369843b85a8025f0e37c418f90fd8a085ca2bb38e8c","src/game/orders.mjs":"2092d4bd49914069c6575007eda61f98e276352e6ed65f0c277c5e41b4640c5e","src/game/pad-input.mjs":"0fdbec7d43be651006cfcae1ccf4e8e514a4306048d4aa0d796aef9ec0c71610","src/game/perfect.mjs":"0b130b4f3046f5cc48e9af5e9ea5d64f1943098c36039ad10926c385b051bc82","src/game/physical.mjs":"f1449debe60a740d46d836c8417d27f5428e06d83f81e20b06ae6214de5a561a","src/game/placement.mjs":"c3c68f559cc847774c1005466cf987c21444a32b0ea8ee41f45d973dd9d40ce4","src/game/play-miss.mjs":"40d88563c96ccf30d222bebb503be670774f97b7ac47255e5bb73fe12db4635f","src/game/practice-book.mjs":"6bb21c42f0ce3834633deb497ff7273ed9283ac5d2c72c22f439d1f5c1fe8af2","src/game/pressure-lines.mjs":"12ffc5d801b3ea0f7899d3562fdf10fd5d1f96aa3e37def7570bce736a08b43f","src/game/pressure.mjs":"5795ea443138a513ea167ab8bf30c951fa9c395fec56fbcbc427402c3efedb36","src/game/programme.mjs":"dddf28ffd5c0d88dcd8e626427b2c2fab54c0a0e5643bfaf9136fd505e5b9c00","src/game/race.mjs":"6fb9cb4619c28c933893b47d69b3dd7112196569a57e122e0544c9dccce85907","src/game/range.mjs":"791c730c1c8ed11ff232e92640154ac82e06b3f868dd8d3af51b89f2707edffd","src/game/review.mjs":"33cfc63f50a8d2d5698d14bc4be0511216541424afa1b62833c255a81e868eca","src/game/rim-lessons.mjs":"b34bfc6cb4a64bda95e7bfa75f1621ee5189d3c16dcf3d6fe3ae2e412f17a13b","src/game/rim-rounds.mjs":"07e6e6fa9608512645929995b841c96e1963936e0023cc1f44cb7c87feb6f81a","src/game/rival-kit.mjs":"30acaa97ce04d384d56d3065cacc3d7a0b68249a15be9d283043cfe6eef40b61","src/game/rivalry.mjs":"ed6426fada1f5ccf8615042e693aa9fe2f4bc7484734d66a1bb6db870b53e85d","src/game/route-book.mjs":"b4779f107ff7c1e6d4029f5217215098542f16484684fea7a4d4f719fc887cd3","src/game/route-guide.mjs":"e2773dd7d198562aee331540b09a19eb9546659588c49c46e17fe7f2dfc1ff6b","src/game/routine.mjs":"f80d01cbefe535969ee53a0136a9c9a51e5cf5a11cf9423949d211011c8c36a7","src/game/same-double.mjs":"099111f64ed63073bd4588bd1630b791c1a47040f345af2d07748fea6fb7dce7","src/game/scorecard.mjs":"edf892c80bf749cb7c42b0ffc484c444462127d63a6ce12fc6a0f12a98e54fe1","src/game/scouts.mjs":"51d7d0384d8a8c17c86e2a5056bb398b9204f0305e0a694f6ccf68a387469d61","src/game/season.mjs":"adb48db53b15369856af8035a91c0230a4dda0258749a33d34d7527e914c184b","src/game/splits.mjs":"12da5ffee3a473f4ea4a5a4854497320f9cc75d2dacb4b0cddc9d5fb9be8708f","src/game/tactics.mjs":"5437d6cb82ca741b32b3b0bc22ea403040bbd0127a6e53eeebd02e4179f9d50a","src/game/tempo.mjs":"427725a3a238100552fec6d34f45f36fde79b6dcf55191d0c3bf92cbbf29cd73","src/game/throw-coach.mjs":"c610df5bc16a1ac663f67b6babe632845454a31c68ecc5390b945ae402d1e579","src/game/throw-cycle.mjs":"23f5f75a247e4e1c319a30c9e428b0dd68a51044863eb62cc11aac57bb63b3fe","src/game/transfer.mjs":"bc3a16b61e24dfda4ea6b14114623388f9bf3ce1f85dc64fcf705142b270f982","src/game/treble-bridges.mjs":"1e2c5e1ce20a536b4d45a67659f277c0d0d8917ac077b694f2459ace199f6810","src/game/treble-table.mjs":"c5429a01dd7434120de847b34a78303c64f97d18f7360795e259e89049bc2450","src/game/trophies.mjs":"e1ea45f8eaafc4dadba54514515b1176979c1cbfaecb57d124e418e9d59cef12","src/game/visit-pace.mjs":"20ecd675ff10128bbcf600f203f7220ead8357597ea482e88890cfcb507caa0a","src/game/visitors.mjs":"9c885e1cedd30b37b7b2017b99e00628f062cd18e628b993fa645beaf2d3d5b0","src/game/wire-call.mjs":"cfb16a38370b53495ef004a741329074474c4ddef84d5445da549405032fe31f","src/main.mjs":"e71b1ec00dfa6df864688675a05af23de5c08a29e2af17963e38ea32d3b829b9","src/pro-routes.mjs":"8eae5705c41ceaa0d674690b853c5234ef857e7ebceb6d4a650a0aff7726e988","src/render/anatomy.mjs":"ceac3c87821cea177b73b7ccb663e46889d7e10f16695e5c18a67eb2141e1206","src/render/atmosphere.mjs":"22b30b90360e46e84882e0748a84afb5f68ed937f4b0988938e3732c0e1ad43f","src/render/backroom.mjs":"b67ac3d258e63f5842063c0eab26a9a5daafa1ec8b00affaed94e5368848d0e7","src/render/baize.mjs":"be9fb8458e0ed8936e820c343826d5f66a621d9b7ebce70923566e7222e3ea64","src/render/board-kit.mjs":"6d7c4ada8c3f3ce9ea6e5f6e760583718e5cafb36e8519419b082c44ec05f8df","src/render/body-block.mjs":"c2fb0790b828e16c1f118423521a7e6d412372472b845c25365e228d5ba43d29","src/render/booth-action.mjs":"65e5c4c72bc3c31e197d933d6d3951172698105c9109cd0a6d7ec6f9e4605d1f","src/render/booth-cast.mjs":"c740958e01eb10a4f837544a243b3620e8ff91806f0f4fbfc89cfc857923ab67","src/render/booth-fits.mjs":"3765bb22b29124e7123c4ccbae98d70faf190d6aa42649b9f01d4cfec17876bb","src/render/booth-groom.mjs":"357c53d572eacdbf5aec7487236d23e210e190745b2a4b54340b7cb854212b51","src/render/booth-set.mjs":"ee720f4b047fedb02b24e19ba460e4a14b13a2abb8c487034a580302fd8ab82c","src/render/booth.mjs":"75b871c97ed59c56580385746334cb9c2c67c7480883c373bca44f2ef21de47f","src/render/changeover.mjs":"e6e4d0d6fc2aeafceb9a055e95bb89dafd291c844377dd749dbe58586e7b275b","src/render/collect.mjs":"4e3d7f2ee13fac9cf22dc9ade6e616a269d19b55deec8d505468dcfbf8711a81","src/render/dart-rig.mjs":"7a1e1d53217d1d5ff05b23279e56752727856cd1cbee43c85e79f2c5786f09dc","src/render/decider.mjs":"1f0a54f1bd69cfeae1b67d5a8ac1430aa9370d6f34fd8e152b5cf8ac54986f3c","src/render/digits.mjs":"206c23d816c751e61f03b41a80a7ab1b1e4e58aa2da1eb6e530a26c7dd693ec7","src/render/drape.mjs":"260336c4df3317ca3ff4a54bdc6d64d8949f6845889276e8179e5e28deb0296e","src/render/entrances.mjs":"ed80733a2062a757bd77a083ded6857b6e7987542727af672f8fffb1802fbbf0","src/render/face.mjs":"8b6b83350f339cecdcafd187ac30ee428ff268fdfc0d910a25d491233735de1e","src/render/fit.mjs":"dec88d76aad2ab583f565b544529fb32fdb6efdfc16074ca411b5ac31c762a57","src/render/flight.mjs":"e6e27f861de6fab811294dd50f783e2d40c056a9be38803b5ecf06518cd36ccd","src/render/form.mjs":"ca52d0dde0d92ae078ccec21965efd31d1e6b9db481dcdac3304bf423586818c","src/render/geometry.mjs":"b4584288deb3c73b354b10d62cd3224a559def5c7b6f4c507998fd16ae6601db","src/render/grip.mjs":"1a26aeccd0e40dad4f13c6486a242b7dc4c535980b52ca3418baecdefd1c4003","src/render/groom.mjs":"7cd726cc83e71180b7d8ce41c99f16a11f108dc1f70d8e4ec79fd5c9f5282f13","src/render/hand.mjs":"0c017bdb39667c50a8f71fe043dd4d2ea8ed175c3d1ec7d2523a19c5e8a11fa1","src/render/hold-view.mjs":"279d0f701ba8375a6996d4cb01f3f6163026947a2102f2c1d4554230738c8b7a","src/render/home-ring.mjs":"adc6329e1a0f8218c5e80370860fcd1b9452c82e6e8d8e3ec797cda3cc4a6f44","src/render/home-wall.mjs":"c34b47318ab930726a5c1292cb459e50a118add9b4aac163844b8664f59f6ec9","src/render/impact.mjs":"84e33eb3856af8917885d196baf5f94ac730ee99b454d469498cd4bff8f4fd9b","src/render/jersey.mjs":"21641eb673da175806a3ea692c9740f52533e9f4695eed94834546d6ed7a0698","src/render/keepsakes.mjs":"b6c56e26b57ac698e0b36a744b4671a26c69c01e57de9aab387a4bf5b9701a74","src/render/kit-light.mjs":"fc01709d1de5d7e1e859549096d0552067062bac560d33cefe7925e11e70c52c","src/render/kit.mjs":"8691741c9fca2f5b63904679551890aed0475f54c447aa4973896facdbfc9473","src/render/landing-lens.mjs":"a97f08ced9dbd37d1fd0af11a539a59394eeb40dcb70fd2b85d3de0150aac404","src/render/lane-flight.mjs":"7aae89023701f50b25f7cfe8e662510762ed87b6f0e7aa1f7b5f74f2091e580c","src/render/lie-camera.mjs":"dac8122647ad080633544032ba5be6642f14c745ae2cc5bbf62f5bdf605074c6","src/render/lighting.mjs":"29c28b37f8a32e015729e75f141ea8f4a638a465ae17acbe1be8eb4e46aeaaf3","src/render/limbs.mjs":"6f480333f0382a4317d085fdd4d12014f7a63395f319d238fb8be2f18c593109","src/render/marker.mjs":"45fd5ae885eb7195782a9001649e605ffea799256766b2692ed41408c74ac958","src/render/mini-studio.mjs":"91891a62ccb01595d441f0f1622e7a461c40644ffbb4ce65e43fa094afcf929a","src/render/mounts.mjs":"5021625f3d42a4947bddbdb70016053682eb160f0c1f8cdd21dca895b3c0416a","src/render/number-ring.mjs":"41013fdc55ed82835ca41a4ff6d86fa6acd5f740e919f7cd71840aa0549ee464","src/render/paint.mjs":"29634141f176200b408bb8697caf51aa160749879420f3fa66842271a67d1b8f","src/render/pavilion.mjs":"14fe6926f9afd01677226e8bd5043397a6d5aa8e1eb0c6fbc83ab21d52c80813","src/render/persona.mjs":"3965fe7c84139b9dca097e28fa210af73467e1bb4abba06183395a2f4ce6a9e0","src/render/pinch.mjs":"aeafe675514fa7931efb3ff4dd51c356d9767ebf923d0c0e6725d58c7ffcc840","src/render/players.mjs":"7970d716396507abbb4f6fc4c2c1212c31fbeccb0081b8039b77ea004db0758b","src/render/posture.mjs":"0c5fdd531cdb71947b627263e61152bb580030d29109e73b22793b2599851a80","src/render/props.mjs":"f2145c8063dfec69a97502062f034f7b635f87ee1e752ca5711aa2bf9fded290","src/render/quality.mjs":"9c913d3f9e8202f03157eace5de15704ee435831a432bb81a9d3292bc07bf3bb","src/render/reactions.mjs":"d568bc992a0073513662e6aeff4e8044d2d330279b2ccdc9c429a503c2a75a98","src/render/respect.mjs":"893dbdb977705d57a26888a189e8ac98ad4142f708dae0a46b9b2bf69e6c45e6","src/render/result-lens.mjs":"92a698e8edac2acf63c6315c505b3bbd806c8b4305357aee28ae07ad6b351574","src/render/riff-hair.mjs":"26e25e32759b8cbc17f89a4ea6771bcc0e4ba8345b67319251e7cacca6b25a68","src/render/rival-dart.mjs":"610d434a746d5b93c8bd586a1f2bb468aa534e3c97621402f780ef203be66de6","src/render/runway.mjs":"e7071efc80dd0263a3e06d4afb4653243e5a667e4200f20a38ad3bae3b73bdda","src/render/scans.mjs":"7b73689420241a50a617158c95447da2ef11a2a416558da523911da72850a046","src/render/showcase.mjs":"32cc236fa94de6ba8e8208485358d58bfe699103a6aeccbd604ac1f1501f24fd","src/render/souvenirs.mjs":"2585ea8190f1e63ac4018afa599a2e1a51805f8105c0ce7d974fc82adb31cf12","src/render/stroke.mjs":"391e715b9d99121674628f8b28265361a9dbfdcf33260aa1586e37bb35f23cde","src/render/suspension.mjs":"f82414013bf4b46b5b3b1a2f7817ae4e65784711585b9690795e9be7ae8ca799","src/render/tailor.mjs":"e59ea2b36d8dcdba464ae8ca0d06b863901d7190a488fd814ad2c276b2414ed5","src/render/terrace.mjs":"e1e918c4dde6a0936e4ace7ba0a85c57293ec9b8863bde4dc47ecbdf9cb43b07","src/render/textiles.mjs":"6441b183d6e18ca10baac6f1e9be70ae2b274cd16660c5804ce41c67c3af1c60","src/render/textures.mjs":"226203406c43ccb5c9e996445693e72ada6c6d2402d76354b47def97a001d09e","src/render/trousers.mjs":"2d65fd0abfc22483cad81bbb8e32ebb20f672c26bb17312eb5c22e78ba0800a6","src/render/walk-on.mjs":"33b8c51baba4e3876b9bbed7c3ddb18b31db899cdf7996942a1c45ffd97f75cb","src/ui/academy-entry.mjs":"45c5521d36cdc901c9f41eaaa1b9b249bbb70cd5da8165d36139ebeccf51ccb0","src/ui/academy.mjs":"a3bac40fa6e9bfc56791f228aa4baffbae2d2080537bd4677062e45de9c26209","src/ui/banter.mjs":"c91966ccf5c0824accdbce3c13840c382176ac7da68955de5f4f9aea1577d2b1","src/ui/board-card.mjs":"db1cb4b492f9f2ce881e04f87cf191d090065b2eb2f2e75626f7c6a2b97ff954","src/ui/bulletin.mjs":"3aa86a1f342dc3798ec83a0a17c1f768f3d87defd438ad34580f7827299da31e","src/ui/cabinet.mjs":"9da6650708f3af265c3dd637151fc1c550d8074862bd5cfe51793309047132b8","src/ui/call-film.mjs":"b020a4fcfefa5ef8c9afc290dd86dd44d67277d6f85382ea53d478f3a419fb0a","src/ui/campaign.mjs":"06fe7a9e394bd60d71f54c4ccaa1bd011eb77dfbabb75318e18b0f776e69b005","src/ui/cast.mjs":"5d0790bf0ec7d4fea2016579e1dbe956c68ca1fdf1e52b5875d20cd16dc56d92","src/ui/chalk-duel.mjs":"4d72587ad6ea8d659ca49c14666161d7c001091014dcb1b40ce0a58f00538405","src/ui/chalker.mjs":"1461c324d883e769a3ee4d7c9ea9e01178e6bb7e20d148bc19fbca5a4ddb9b82","src/ui/chalkpad.mjs":"00c088ea8321c33ddbeb90bd06940a8451e38eae246ae894b8a723b315367e14","src/ui/chase-phone.mjs":"3a2e13b764d0df1f22a3d9c2217d88eff88b8d58b50880b1fcf7bde343ab74a3","src/ui/club.mjs":"e30d8bf1bc46a2048a879b63d234dd38ab6c80af4aff33ffbc625240cf65a38a","src/ui/coach-board.mjs":"5b84ab9f9cdf6e4488170c158dd0c8618ebfb3f636b3754ff1ace21224c6d680","src/ui/coach-room.mjs":"5ea3f2cc618e73f845ef50f7e67658304b1c408e7b822c260623da8eddb4dbb0","src/ui/collection.mjs":"11821eb921dee27672ffdf2a00739c0f762c6161fd65b965565f16fd182a078f","src/ui/commentary.mjs":"6ae385cab1075b9d7bbb74ecb9bffb59763b5e5f95cab4a6cfc73c2a6b32b2de","src/ui/cover-view.mjs":"4112a39557e73085a01acb0a8f4e248d447b1ec9e1cada477f7118f73cd5087f","src/ui/daily.mjs":"1aa4aae370a75b18d015d68b54498eb9ce1a2f76f1296c0cd34d3c4b10b5ee8c","src/ui/diary.mjs":"d522c8b8d8e47d7bedc2007d4312b5eefd5d7ed3227c1ecf0b845db188b78ca6","src/ui/drill-desk.mjs":"0bf48db3dcce77ae4057c3ede8398d178251dac41f98f3058e85294a0e95ae2c","src/ui/drill-phone.mjs":"fd2d7103c598e6f7b24db12afb36c8e52e7284dadf78bb30f2d60bc961c607d8","src/ui/events.mjs":"3d62d2e3324c68806461410f7bd3d2eb16221accbbeb3dfb1ecf701e28f1e7ac","src/ui/festival.mjs":"751d0f866199a42e0399338e9542e0289ef470851b585be6046547b32e257673","src/ui/film-example.mjs":"74001cacaa110c205e3c20cdaa5dfc10645ea5ed4090ad72935992c64972edf3","src/ui/film-marks.mjs":"c890932ef2289d2faf30381720866cc74aa733b993627737ea85d7b8dbbf9a0a","src/ui/film-room.mjs":"79115b1fd61205825b5fd32b2dadda9920c4302093ce560daab011982726995a","src/ui/film-study.mjs":"e1d1288cdaaee6f3c4b9e6e6edc0d0b815d4dfe84a783c43df4044ccf37bce94","src/ui/film.mjs":"4045162466116035078647f854034d441629186e0cd682af1f3e3bd15cc28a23","src/ui/finish-class.mjs":"f48fc8f6c5c3625976948a81f6a20284dcbf841c9120d52f31991e9e7ab153f2","src/ui/first-visit.mjs":"5145f2463026449467e41b7e4757c06e9db4c89022f786ffccdac78751eef941","src/ui/five-board.mjs":"33278592c90fa311cdfa4199d57411adb010a609a0cd44120160a268c9d2fcfc","src/ui/footing.mjs":"b04fbc2f263b798bef4974a137bd675dc6805a60bddaa918c8f69e8c9ac3d958","src/ui/form-book.mjs":"f0a34066682db67224881511195a795caa96728f397788b22ae3827435f0733a","src/ui/foyer.mjs":"a3dea901ffdff30451838346ab7da112db7b0d0f1037c3ca70c12fc8cc3e198d","src/ui/gamepad.mjs":"cc08e8c082910519ff64a141f087a322dacb5dd7610e61a85c6857d52135ba69","src/ui/gear.mjs":"8ea6a781dab01c3e8b94edc8b2d8c1538ec9cd0301f13659dc2f99998301beb1","src/ui/golden44.mjs":"e32160af650e59a6821b7de3dabd35024057a79012f27e219474fa5aee08652b","src/ui/group.mjs":"db56322a90e3c9adba8732f13cb2998e99dae0939f96b62fcb1c4c5180b73af3","src/ui/hold.mjs":"0031bb571e8688d4cc2f50d1c65689690e3518b13255cc9b6e5059084e9a48b2","src/ui/home-board.mjs":"3eafc293afb6ee75516a0d74bbf439e2745bd69dc56a23412281ef4e2096bdcf","src/ui/home-spot.mjs":"7cb63408da93a23d047094cbb65eaf5325c9326b396b74599372c189f1e6fa12","src/ui/input-desk.mjs":"97aefedb269b4ed1918a134eab8e4246bad1d98a650f65f605674796fe97be40","src/ui/interval.mjs":"3e4a57368eee5576ecb164e3cc1299a8918d1b78881285c9e21f150034eb687d","src/ui/lesson-guide.mjs":"9bbe6dcab189fc53b00143b188651ae0241d614e6daa3ed1ba4f1d00db1ac56f","src/ui/lie.mjs":"26415019cea554f11794962b53844439b1cb0aa6d8a385151566d27daf8430cf","src/ui/locker.mjs":"7378c6859db331699d79dd2590d9f2f937dfacf5c06db718139c50028750ec37","src/ui/matchroom.mjs":"dc5811d0251b30751757b200760b92d1e4978b5b76b8575478e8438ba10251d5","src/ui/optic.mjs":"667250dfbdc44e1cbd7b22f471062e632ebcc9f82b03f917961b25b24500ee89","src/ui/pad-nav.mjs":"b2b564a1f2bda4de42e8d6823c2b12c8f91cc34669f58f61a79b3a756f810689","src/ui/pause.mjs":"af941d1fe7d9a9ee76760c8e7216024ca8ea238b12cb73bc7819ed38f457ad50","src/ui/perfect.mjs":"e8d5ddfb055286a9a54bdfd2991a70f8048e6d5f6c9e7645d16358ac9cd58a41","src/ui/play-miss.mjs":"fb3d213b63670bef295e7cda2075643fe76ad497d3198a279f4cc5892002ba73","src/ui/portraits.mjs":"b9290a8e3a805094f331be51b72092a5a5ceba9818a2b017136436f6e8ac3134","src/ui/practice-phone.mjs":"3eee416bb81e01af6e6008fbaebce97d124813841b7b12b93a6345e8063b0e72","src/ui/pub-modes.mjs":"852f8df29cc264a1e59d887bf4267e112a33bdd54a23785f0fc03d08b9681119","src/ui/range.mjs":"480559d733a0c61e2916c4f6cd1e24438213242baefc06f1fc011ea753ae94e5","src/ui/real-oche.mjs":"9240d0f0d6671c6270b76c89192f2815ec7a7fe85ede9af8e0488990217b68e2","src/ui/rehearsal.mjs":"20b55c3c1fc8c05ee0f07b8ae734ae4e73ba6e48f4ef0a784fe1750d1e887788","src/ui/review.mjs":"c73220eb1154e163aecc82a9432a8f40bd2573201e921697abd23a32b32d52d4","src/ui/roster.mjs":"36841464c490beb541747af5efef4c25ea43cbd306fb185e0762e3d3eaaa8ae7","src/ui/scorecard.mjs":"c48d6c9b7fb49d07b3342226c561ea31678170caa88ef5ce4cb6de909d13e0e0","src/ui/scorer.mjs":"8acebc508d205d122461006aef9a94fa156836af0cc8df403bd2cd1da7aaaf00","src/ui/season.mjs":"65cf5fdae9cbf1ea8d84c6ea6608a77161ae613ebb22b5506707ee8912719657","src/ui/sight.mjs":"bc981fd99ddd3cf868b09e4b40c7ee6297ba7baf2cddc3b3a96ba111f46a6220","src/ui/speaker.mjs":"b04a730a68510529696cfa56656593be71f1ba3d6a6e0b1eab92757103340431","src/ui/stage.mjs":"6c1cf812dee2477645fad816c7d0736f8e269b965cb4fcc0dd43fa01b40bf96c","src/ui/stance.mjs":"2c16ea9e7a5967ac7b80e6be2f562acc3978cf849be179252ad6c805c9f73394","src/ui/throw-film.mjs":"5f87e847c410e4efae23a9660c12e2d94429786861d4efc116d3f133bc361d33","src/ui/transfer.mjs":"fb32ca135ff495bd5a84fc0359497e0fd2ae5df2ba759888e53f5bf189d262fc","src/ui/treble-table.mjs":"7d91965f47767eb8e80e3cb4b1d04ae2b0cf637beeedf4560b5971e131994beb","src/ui/trev-portrait.mjs":"339392270e980fc77c724842ee551b14c85753f9516f3938b22b5d3a50975cfd","src/ui/trophies.mjs":"b03b146db2c290297ded030a7168c44b2fd2e4c518301acb49febb739c6e540d","src/ui/twenty.mjs":"babcb4b4595eb4e1be01279c812e414f8144f1b44ff698232bd3fb10f1745499","src/ui/venues.mjs":"7351a43b885f0901ff363e7e5b3c20836af4697d8180bc95f467b13027c0dd4e","src/ui/view-tip.mjs":"cbed9e9d83911e7ed119e583aaf1820bf107846973b5cc96c904c56c9f040bc6","src/ui/visit-lens.mjs":"863a3ebbabe563284ff59cf56e817f889c487ff2aafe9823c106dee722283fc7","src/ui/visit.mjs":"038d6fbb5620f80f1f9322a2373a8aa660ea709c00be8f0501cd491d62558641","src/ui/wire-call.mjs":"07912706e5ab0c153b3f4451a5f2d65209b22d4176aafcebdbeea2010e603e23","src/ui/world-ranking.mjs":"0398d950cd6611443ebd4fe3a085bc2698f477f9d380f7d71b3822a21f14fcff","vendor/three/three.module.min.mjs":"3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6"};
const CORE_PRECACHE_URLS = [
  './index.html',
  './oche_light.html',
  `./vendor/three/three.module.min.mjs?${CACHE_TAG}`,
  './manifest.webmanifest',
  `./assets/oche.css?${CACHE_TAG}`,
  `./assets/matchroom.css?${CACHE_TAG}`,
  `./src/game/orders.mjs?${CACHE_TAG}`,
  `./src/ui/matchroom.mjs?${CACHE_TAG}`,
  `./assets/nights.css?${CACHE_TAG}`,
  `./assets/matchroom/booth/pair.webp?${CACHE_TAG}`,
  `./assets/matchroom/booth/gallery.webp?${CACHE_TAG}`,
  `./assets/commentary.css?${CACHE_TAG}`,
  ...['ui/commentary','audio/broadcast','render/booth','render/booth-cast','render/booth-action','render/booth-fits','render/booth-groom','render/booth-set','game/calls','game/commentary','game/programme','game/draws','game/race','game/campaign','ui/campaign','ui/diary','ui/bulletin','game/throw-cycle','game/gestures','game/routine','game/footwork','ui/footing','render/board-kit','game/film','game/perfect','game/same-double','game/comeback','ui/film','ui/perfect','ui/call-film','ui/speaker','ui/visit','ui/film-study','game/circuit','game/visitors','game/tactics','game/scouts','ui/roster','ui/events','game/lingo','ui/banter','game/trophies','ui/trophies','game/season','game/scorecard','ui/scorecard','ui/season','game/festival','ui/festival'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
  `./assets/cabinet.css?${CACHE_TAG}`,
  `./assets/season.css?${CACHE_TAG}`,
  `./src/ui/world-ranking.mjs?${CACHE_TAG}`,
  `./src/game/field.mjs?${CACHE_TAG}`,
  `./assets/calendar.css?${CACHE_TAG}`,
  `./assets/players.css?${CACHE_TAG}`,
  `./src/ui/portraits.mjs?${CACHE_TAG}`,
  `./assets/scouting.css?${CACHE_TAG}`,
  `./src/game/rivalry.mjs?${CACHE_TAG}`,
  `./src/game/pressure.mjs?${CACHE_TAG}`,
  `./src/game/pressure-lines.mjs?${CACHE_TAG}`,
  `./assets/walk.css?${CACHE_TAG}`,
  `./assets/range.css?${CACHE_TAG}`,
  `./assets/home-board.css?${CACHE_TAG}`,
  `./assets/drill-phone.css?${CACHE_TAG}`,
  `./assets/checks.css?${CACHE_TAG}`,
  `./src/game/physical.mjs?${CACHE_TAG}`,
  `./src/game/transfer.mjs?${CACHE_TAG}`,
  `./src/ui/transfer.mjs?${CACHE_TAG}`,
  `./src/game/houses.mjs?${CACHE_TAG}`,
  `./src/game/range.mjs?${CACHE_TAG}`,
  `./src/game/tempo.mjs?${CACHE_TAG}`,
  `./src/game/nearest.mjs?${CACHE_TAG}`,
  `./src/game/chase.mjs?${CACHE_TAG}`,
  `./src/game/throw-coach.mjs?${CACHE_TAG}`,
  `./src/game/coach-tape.mjs?${CACHE_TAG}`,
  `./src/game/board-routines.mjs?${CACHE_TAG}`,
  `./src/game/board-tracker.mjs?${CACHE_TAG}`,
  `./src/game/closing-beds.mjs?${CACHE_TAG}`,
  `./src/game/board-handoff.mjs?${CACHE_TAG}`,
  `./src/game/board-five.mjs?${CACHE_TAG}`,
  `./src/game/five-note.mjs?${CACHE_TAG}`,
  `./src/game/match-routine.mjs?${CACHE_TAG}`,
  `./src/game/board-advice.mjs?${CACHE_TAG}`,
  `./src/game/film-geometry.mjs?${CACHE_TAG}`,
  `./src/game/coach-routines.mjs?${CACHE_TAG}`,
  `./src/ui/chase-phone.mjs?${CACHE_TAG}`,
  `./src/ui/coach-room.mjs?${CACHE_TAG}`,
  `./src/ui/film-room.mjs?${CACHE_TAG}`,
  `./src/ui/film-example.mjs?${CACHE_TAG}`,
  './assets/coaching/three-throws.mp4',
  `./src/ui/throw-film.mjs?${CACHE_TAG}`,
  `./src/ui/film-marks.mjs?${CACHE_TAG}`,
  `./src/ui/board-card.mjs?${CACHE_TAG}`,
  `./src/ui/five-board.mjs?${CACHE_TAG}`,
  `./src/ui/coach-board.mjs?${CACHE_TAG}`,
  `./src/ui/range.mjs?${CACHE_TAG}`,
  `./src/game/home-save.mjs?${CACHE_TAG}`,
  `./src/game/drill-book.mjs?${CACHE_TAG}`,
  `./src/game/drill-checkout.mjs?${CACHE_TAG}`,
  `./src/game/drill-clock.mjs?${CACHE_TAG}`,
  `./src/game/drill-courses.mjs?${CACHE_TAG}`,
  `./src/game/drill-doubles.mjs?${CACHE_TAG}`,
  `./src/game/drill-events.mjs?${CACHE_TAG}`,
  `./src/game/drill-finish.mjs?${CACHE_TAG}`,
  `./src/game/drill-grid.mjs?${CACHE_TAG}`,
  `./src/game/drill-library.mjs?${CACHE_TAG}`,
  `./src/game/drill-metrics.mjs?${CACHE_TAG}`,
  `./src/game/drill-partner.mjs?${CACHE_TAG}`,
  `./src/game/drill-routes.mjs?${CACHE_TAG}`,
  `./src/game/drill-save.mjs?${CACHE_TAG}`,
  `./src/game/drill-scoring.mjs?${CACHE_TAG}`,
  `./src/game/drill-session.mjs?${CACHE_TAG}`,
  `./src/game/free-throw.mjs?${CACHE_TAG}`,
  `./src/game/home-bot.mjs?${CACHE_TAG}`,
  `./src/game/home-mark.mjs?${CACHE_TAG}`,
  `./src/game/black-white.mjs?${CACHE_TAG}`,
  `./src/ui/home-board.mjs?${CACHE_TAG}`,
  `./src/ui/practice-phone.mjs?${CACHE_TAG}`,
  `./src/ui/drill-desk.mjs?${CACHE_TAG}`,
  `./src/ui/drill-phone.mjs?${CACHE_TAG}`,
  `./src/render/home-ring.mjs?${CACHE_TAG}`,
  `./src/render/home-wall.mjs?${CACHE_TAG}`,
  `./src/ui/group.mjs?${CACHE_TAG}`,
  ...['film-nine','film-wire','film-comeback','boards','palace','masters','blackpool','copper','coast','europe','tokyo','vegas','case','gallery','grandstand','ballroom','skytower','social','marquee','pavilion','entrance','podium','trophy','medals','honours','tour'].map(k=>`./assets/matchroom/${k}.webp`),
  `./assets/players/lineup-01.webp?${CACHE_TAG}`,
  `./assets/players/lineup-02.webp?${CACHE_TAG}`,
  `./assets/players/lineup-03.webp?${CACHE_TAG}`,
  `./assets/players/lineup-04.webp?${CACHE_TAG}`,
  `./assets/players/lineup-05.webp?${CACHE_TAG}`,
  `./assets/players/lineup-06.webp?${CACHE_TAG}`,
  `./assets/players/lineup-07.webp?${CACHE_TAG}`,
  `./assets/players/lineup-08.webp?${CACHE_TAG}`,
  `./assets/players/lineup-09.webp?${CACHE_TAG}`,
  `./assets/players/lineup-10.webp?${CACHE_TAG}`,
  `./assets/players/lineup-11.webp?${CACHE_TAG}`,
  `./assets/players/dot.webp?${CACHE_TAG}`,
  './assets/matchroom/club.webp',
  './assets/matchroom/home.webp',
  './assets/matchroom/showtime.webp',
  `./assets/tour.css?${CACHE_TAG}`,
  `./src/game/delivery.mjs?${CACHE_TAG}`,
  `./src/game/route-guide.mjs?${CACHE_TAG}`,
  `./src/game/form-book.mjs?${CACHE_TAG}`,
  `./src/ui/form-book.mjs?${CACHE_TAG}`,
  `./assets/analysis.css?${CACHE_TAG}`,
  `./src/render/riff-hair.mjs?${CACHE_TAG}`,
  `./src/game/lie.mjs?${CACHE_TAG}`,
  `./src/game/markers.mjs?${CACHE_TAG}`,
  `./src/render/lie-camera.mjs?${CACHE_TAG}`,
  `./src/ui/lie.mjs?${CACHE_TAG}`,
  `./assets/lie.css?${CACHE_TAG}`,
  `./src/game/visit-pace.mjs?${CACHE_TAG}`,
  `./src/game/entry.mjs?${CACHE_TAG}`,
  `./assets/pad.css?${CACHE_TAG}`,
  `./src/game/pad-input.mjs?${CACHE_TAG}`,
  `./src/ui/gamepad.mjs?${CACHE_TAG}`,
  `./src/ui/pad-nav.mjs?${CACHE_TAG}`,
  `./src/ui/input-desk.mjs?${CACHE_TAG}`,
  `./src/ui/view-tip.mjs?${CACHE_TAG}`,
  `./assets/home-spot.css?${CACHE_TAG}`,
  `./src/ui/home-spot.mjs?${CACHE_TAG}`,
  `./assets/first-visit.css?${CACHE_TAG}`,
  `./src/game/first-visit.mjs?${CACHE_TAG}`,
  `./src/ui/first-visit.mjs?${CACHE_TAG}`,
  `./src/ui/stance.mjs?${CACHE_TAG}`,
  `./assets/stance.css?${CACHE_TAG}`,
  `./assets/hold.css?${CACHE_TAG}`,
  `./assets/coach.css?${CACHE_TAG}`,
  `./assets/film-room.css?${CACHE_TAG}`,
  `./src/game/hold.mjs?${CACHE_TAG}`,
  `./src/ui/hold.mjs?${CACHE_TAG}`,
  `./src/render/hold-view.mjs?${CACHE_TAG}`,
  `./assets/gear.css?${CACHE_TAG}`,
  `./src/render/kit-light.mjs?${CACHE_TAG}`,
  `./src/ui/gear.mjs?${CACHE_TAG}`,
  `./assets/route-book.css?${CACHE_TAG}`,
  `./assets/finish-class.css?${CACHE_TAG}`,
  `./src/ui/finish-class.mjs?${CACHE_TAG}`,
  `./src/game/rim-lessons.mjs?${CACHE_TAG}`,
  `./src/game/treble-bridges.mjs?${CACHE_TAG}`,
  `./src/game/finish-progress.mjs?${CACHE_TAG}`,
  `./src/game/rim-rounds.mjs?${CACHE_TAG}`,
  `./src/game/finish-course.mjs?${CACHE_TAG}`,
  `./src/ui/visit-lens.mjs?${CACHE_TAG}`,
  `./src/render/mini-studio.mjs?${CACHE_TAG}`,
  `./src/game/rival-kit.mjs?${CACHE_TAG}`,
  `./src/render/rival-dart.mjs?${CACHE_TAG}`,
  `./src/game/route-book.mjs?${CACHE_TAG}`,
  `./src/game/last-dart.mjs?${CACHE_TAG}`,
  `./src/game/practice-book.mjs?${CACHE_TAG}`,
  `./src/ui/treble-table.mjs?${CACHE_TAG}`,
  `./src/game/treble-table.mjs?${CACHE_TAG}`,
  `./assets/treble-table.css?${CACHE_TAG}`,
  `./src/ui/cover-view.mjs?${CACHE_TAG}`,
  ...['wire-call','play-miss','chalk-duel'].flatMap(id=>[
    `./src/game/${id}.mjs?${CACHE_TAG}`,
    `./src/ui/${id}.mjs?${CACHE_TAG}`,
    `./assets/${id}.css?${CACHE_TAG}`
  ]),
  `./assets/twenty.css?${CACHE_TAG}`,
  `./src/ui/twenty.mjs?${CACHE_TAG}`,
  `./src/game/placement.mjs?${CACHE_TAG}`,
  `./src/game/splits.mjs?${CACHE_TAG}`,
  `./src/game/review.mjs?${CACHE_TAG}`,
  `./src/ui/review.mjs?${CACHE_TAG}`,
  ...['game/academy','game/actions','ui/academy','ui/stage','ui/sight','game/lessons','ui/lesson-guide','ui/rehearsal','render/players','render/lane-flight','render/pavilion','render/marker','render/decider','render/changeover','render/collect','render/respect','render/baize','render/fit','render/body-block','render/drape','render/tailor','render/textiles','render/trousers','render/posture','render/walk-on','render/runway','render/anatomy','render/digits','render/form','render/face','render/scans','render/paint','render/persona','render/groom','render/limbs','render/hand','render/grip','render/pinch','render/flight','render/stroke','render/jersey','render/keepsakes','render/suspension','render/atmosphere','render/terrace','render/backroom','render/kit','render/mounts','render/props','render/souvenirs','render/entrances','render/reactions'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
  `./src/render/result-lens.mjs?${CACHE_TAG}`,
  `./src/render/landing-lens.mjs?${CACHE_TAG}`,
  `./src/ui/optic.mjs?${CACHE_TAG}`,
  `./src/ui/cabinet.mjs?${CACHE_TAG}`,
  `./src/game/exhibition.mjs?${CACHE_TAG}`,
  ...['sal','silk','dot','flash','kit','ice','gauge','chip','rory','len','mo','nell','marge','pip','brock','ida','reg','vera','basil','ezra','dino','nora','eli','pearl','rhea','frank','gus','ada','raf','pat','stan','ivy','vito','flo','tess','alf','joy','lex','remy','zap','sid','riff'].map(k=>`./assets/exhibition/${k}.webp?${CACHE_TAG}`),
  `./assets/matchroom/sunday.webp?${CACHE_TAG}`,
  `./assets/matchroom/league.webp?${CACHE_TAG}`,
  './assets/matchroom/arena.webp',
  `./assets/matchroom/arena.webp?${CACHE_TAG}`,
  `./assets/club.css?${CACHE_TAG}`,
  `./src/ui/academy-entry.mjs?${CACHE_TAG}`,
  `./src/ui/club.mjs?${CACHE_TAG}`,
  `./src/ui/scorer.mjs?${CACHE_TAG}`,
  `./src/ui/foyer.mjs?${CACHE_TAG}`,
  './assets/matchroom/flight.webp',
  './assets/matchroom/snug.webp',
  `./assets/matchroom/snug.webp?${CACHE_TAG}`,
  ...['anton','barlow-condensed','manrope','caveat','fraunces','jetbrains-mono'].map(font => `./assets/matchroom/${font}.woff2`),
  './assets/favicon.svg',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/matchroom/spares.webp',
  './assets/matchroom/walnut.webp',
  `./assets/matchroom/walnut.webp?${CACHE_TAG}`,
  './assets/voice-digests.json',
  `./src/main.mjs?${CACHE_TAG}`,
  `./src/engine.mjs?${CACHE_TAG}`,
  `./src/pro-routes.mjs?${CACHE_TAG}`,
  `./src/bots.mjs?${CACHE_TAG}`,
  `./src/game/config.mjs?${CACHE_TAG}`,
  `./src/ui/interval.mjs?${CACHE_TAG}`,
  `./src/game/interval.mjs?${CACHE_TAG}`,
  `./src/game/locker.mjs?${CACHE_TAG}`,
  `./src/ui/locker.mjs?${CACHE_TAG}`,
  `./src/ui/venues.mjs?${CACHE_TAG}`,
  `./assets/locker.css?${CACHE_TAG}`,
  `./assets/navigation.css?${CACHE_TAG}`,
  `./assets/case.css?${CACHE_TAG}`,
  `./assets/finish.css?${CACHE_TAG}`,
  `./assets/broadcast.css?${CACHE_TAG}`,
  `./assets/foyer.css?${CACHE_TAG}`,
  `./assets/match.css?${CACHE_TAG}`,
  `./assets/scorer.css?${CACHE_TAG}`,
  `./assets/pocket.css?${CACHE_TAG}`,
  `./assets/oche-view.css?${CACHE_TAG}`,
  `./src/ui/pause.mjs?${CACHE_TAG}`,
  `./src/ui/collection.mjs?${CACHE_TAG}`,
  `./src/render/showcase.mjs?${CACHE_TAG}`,
  `./src/game/mastery.mjs?${CACHE_TAG}`,
  `./src/audio/mix.mjs?${CACHE_TAG}`,
  `./src/audio/room.mjs?${CACHE_TAG}`,
  `./assets/music/ambience/crowd.mp3?${CACHE_TAG}`,
  `./assets/matchroom/terrace.mp3?${CACHE_TAG}`,
  `./src/game/grouping.mjs?${CACHE_TAG}`,
  `./src/audio/voices.mjs?${CACHE_TAG}`,
  `./src/ui/cast.mjs?${CACHE_TAG}`,
  `./src/ui/trev-portrait.mjs?${CACHE_TAG}`,
  `./src/ui/real-oche.mjs?${CACHE_TAG}`,
  `./src/ui/daily.mjs?${CACHE_TAG}`,
  `./src/ui/chalker.mjs?${CACHE_TAG}`,
  `./src/ui/chalkpad.mjs?${CACHE_TAG}`,
  `./src/ui/golden44.mjs?${CACHE_TAG}`,
  `./src/ui/pub-modes.mjs?${CACHE_TAG}`,
  `./src/render/textures.mjs?${CACHE_TAG}`,
  `./src/render/number-ring.mjs?${CACHE_TAG}`,
  `./src/render/geometry.mjs?${CACHE_TAG}`,
  `./src/render/lighting.mjs?${CACHE_TAG}`,
  `./src/render/quality.mjs?${CACHE_TAG}`,
  `./src/render/dart-rig.mjs?${CACHE_TAG}`,
  `./src/render/impact.mjs?${CACHE_TAG}`,
  ...['trev','kev','bev'].flatMap(who => ['hype','neutral','proud','tease'].map(face => `./assets/cast/${who}_${face}.webp?${CACHE_TAG}`)),
  './assets/cast/trev_neutral.webp',
  './assets/cast/trev_proud.webp',
  './assets/cast/trev_tease.webp',
  './assets/cast/trev_hype.webp',
  './assets/cast/bev_neutral.webp',
  './assets/cast/bev_proud.webp',
  './assets/cast/bev_tease.webp',
  './assets/cast/bev_hype.webp',
  './assets/cast/kev_neutral.webp',
  './assets/cast/kev_proud.webp',
  './assets/cast/kev_tease.webp',
  './assets/cast/kev_hype.webp',
  `./assets/rivals/big_dave.webp?${CACHE_TAG}`,
  `./assets/rivals/steady_eddie.webp?${CACHE_TAG}`,
  `./assets/rivals/nervy_nigel.webp?${CACHE_TAG}`,
  `./assets/rivals/treble_hunter.webp?${CACHE_TAG}`,
  `./assets/rivals/pub_shark.webp?${CACHE_TAG}`,
  `./assets/music/a1_east_end_rhodes.mp3?${CACHE_TAG}`,
  `./assets/music/a2_velvet_b3_soul.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_ally_pally.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_boozer.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_league.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_sunday.mp3?${CACHE_TAG}`,
  `./assets/music/b1_sunday_acoustic.mp3?${CACHE_TAG}`,
  `./assets/music/b2_mile_end_twotone.mp3?${CACHE_TAG}`,
  `./assets/music/c1_velvet_80s_juke.mp3?${CACHE_TAG}`,
  `./assets/music/c2_ally_pally_walkon.mp3?${CACHE_TAG}`,
];

async function pool(list, job) {
  const queue = list.slice();
  let failure;
  async function next() {
    while (!failure&&queue.length) {
      try{await job(queue.shift());}catch(error){failure=error;}
    }
  }
  await Promise.all(Array.from({length:5}, next));
  if(failure)throw failure;
}

// Read a take once. The cache and the player receive the bytes we
// actually hashed, without holding open a second branch of the stream.
async function verifiedBytes(response,expected){
  if(!response?.ok||!expected)return null;
  const bytes=await response.arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const hex=Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('');
  return hex===expected?bytes:null;
}
function buffered(response,body){
  const result=new Response(body,{status:response.status,statusText:response.statusText,headers:response.headers});
  // fetch already decompressed the body. Wire lengths may no longer match.
  for(const name of ['content-encoding','content-length','transfer-encoding'])result.headers.delete(name);
  return result;
}
// A brief edge failure should not cost a whole installation. Retry only
// the affected request, once. Honour backoff longer than 2s by deferring.
async function download(url){
  let response;
  try{
    response=await fetch(url,{cache:'no-cache'});
    if(![408,429,500,502,503,504].includes(response.status))return response;
  }catch(error){
    if(self.navigator?.onLine===false)throw error;
  }
  const hint=response?.headers.get('retry-after');
  const delay=hint?Number(hint)*1000:600;
  if(!Number.isFinite(delay)||delay>2000)return response;
  await new Promise(resolve=>setTimeout(resolve,Math.max(delay,250)));
  return fetch(url,{cache:'reload'});
}
async function put(cache,url,digest,prior){
  const expected=digest||coreHashes[url.slice(2).split('?')[0]];
  // A cache hit from a previous release is just a candidate. An exact
  // match avoids downloading the same artwork and music on every update.
  if(prior&&expected){
    const saved=await prior.match(url,{ignoreSearch:true});
    const bytes=await verifiedBytes(saved,expected);
    if(bytes)return cache.put(url,buffered(saved,bytes));
  }
  const response=await download(url);
  if(!response.ok||response.redirected)throw new Error('Missing game file '+url);
  const type=response.headers.get('content-type')||'';
  if(type.includes('text/html')&&!url.endsWith('.html'))throw new Error('Invalid game file '+url);
  if(expected){
    const bytes=await verifiedBytes(response,expected);
    if(!bytes)throw new Error('Incomplete game file '+url);
    return cache.put(url,buffered(response,bytes));
  }
  if(url.endsWith('.html')||url.includes('.mjs?')){
    const code=await response.text();
    const wrong=[...code.matchAll(/\.(?:mjs|css|webp|mp3)\?(v=\d+)/g)].some(m=>m[1]!==CACHE_TAG);
    if(wrong||url.endsWith('.html')&&!code.includes('src/main.mjs?'+CACHE_TAG+'"'))throw new Error('Inconsistent game version '+url);
    return cache.put(url,buffered(response,code));
  }
  await cache.put(url,response);
}
const directory='./assets/trev_voice/';
const voiceUrl=id=>directory+id+'.mp3?'+CACHE_TAG;
async function voiceBank(cache){
  return (await cache.match('./assets/voice-digests.json')).json();
}
async function olderKeys(){
  const version=key=>Number(key.slice(prefix.length+1));
  const keys=(await caches.keys()).filter(key=>key.startsWith(prefix+'v')&&version(key)<version(CACHE_NAME));
  return keys.sort((a,b)=>version(b)-version(a));
}
async function keepDownloads(cache,keys){
  if(!keys.length)return;
  const bank=await voiceBank(cache);
  const carried=new Set();
  for(const key of keys){
    const old=await caches.open(key);
    const files=(await old.keys()).map(r=>new URL(r.url)).filter(url=>url.href.startsWith(new URL(directory,scope).href));
    const ids=new Set(files.map(url=>url.pathname.split('/').pop().replace(/\.mp3$/,'')));
    // Only migrate opted-in or played files. Download a replacement
    // when an earlier recording with the same name has different bytes.
    const before=await old.match('./assets/voice-digests.json')||await old.match('./assets/trev_voice/manifest.json');
    const oldData=before?await before.json().catch(()=>null):null;
    const required=Object.keys(oldData?.clips||oldData||{}).filter(id=>Object.hasOwn(bank,id));
    const full=required.length>0&&required.every(id=>ids.has(id));
    const keep=Object.keys(bank).filter(id=>(full||ids.has(id))&&!carried.has(id));
    await pool(keep,async id=>{
      const url=voiceUrl(id);
      const prior=await old.match(url,{ignoreSearch:true});
      const bytes=await verifiedBytes(prior,bank[id]);
      if(bytes)await cache.put(url,buffered(prior,bytes));
      else await put(cache,url,bank[id]);
      carried.add(id);
    });
  }
}
// A republish with an unchanged version must never start writing into the
// running worker's cache. Old incomplete generations may be retried.
async function checkTarget(){
  const active=self.registration.active;
  if(!active||!(await caches.keys()).includes(CACHE_NAME))return;
  const tag=await new Promise(resolve=>{
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{channel.port1.close();resolve(null);},3000);
    channel.port1.onmessage=({data})=>{clearTimeout(timer);channel.port1.close();resolve(data);};
    active.postMessage('version',[channel.port2]);
  });
  if(!tag||tag===CACHE_TAG)throw new Error('Use a new game version');
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    await checkTarget();
    const cache=await caches.open(CACHE_NAME);
    try{
      const keys=await olderKeys();
      const prior=keys.length?await caches.open(keys[0]):null;
      await pool(CORE_PRECACHE_URLS,url=>put(cache,url,null,prior));
      await keepDownloads(cache,keys);
    }catch(error){
      // The pool has drained. Incomplete releases must not be mistaken
      // for installed games by the next upgrade.
      await caches.delete(CACHE_NAME);
      throw error;
    }
    await self.skipWaiting();
  })());
});
// Keep one previous release for open matches. Release its storage when
// a single current document checks in. Leave future installs alone.
async function retire(currentId){
  const previous=await olderKeys();
  if(!previous.length)return;
  const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  if(tabs.some(tab=>tab.id!==currentId&&tab.url.startsWith(scope.href)))previous.shift();
  await Promise.all(previous.map(key=>caches.delete(key)));
}
self.addEventListener('activate',event=>{
  event.waitUntil(retire().then(()=>self.clients.claim()));
});

let downloading=null;
async function status(cache,download,report,repair=false) {
  // A registration can survive the loss of cached game files. Recover
  // only missing files on request, with the same checks as an install.
  const existing=new Set((await cache.keys()).map(r=>r.url));
  const missing=CORE_PRECACHE_URLS.filter(url=>!existing.has(new URL(url,scope).href));
  if(missing.length){
    if(!repair)return report({state:'incomplete'});
    await pool(missing,url=>put(cache,url));
    return status(cache,false,report);
  }
  const bank=await voiceBank(cache);
  const list=Object.keys(bank);
  const remaining=list.filter(id=>!existing.has(new URL(voiceUrl(id),scope).href));
  const total=list.length;
  let saved=total-remaining.length;
  if(download&&remaining.length){
    if(!downloading){
      downloading=pool(remaining,async id=>{
        try{await put(cache,voiceUrl(id),bank[id]);saved++;}
        catch{/* Misses are counted after the batch and can be retried. */}
        if(saved%14===0)report({state:'progress',saved,total});
      }).finally(()=>{downloading=null;});
    }
    await downloading;
    return status(cache,false,report);
  }
  report({state:'ready',saved,total});
}
self.addEventListener('message',event=>{
  if(event.data==='running:'+CACHE_TAG&&event.source?.id){
    event.waitUntil(retire(event.source.id));
    return;
  }
  if(event.data==='version'&&event.ports[0]){
    event.ports[0].postMessage(CACHE_TAG);
    return;
  }
  if(!['voice-status','keep-voices','repair-game'].includes(event.data)||!event.ports[0])return;
  const report=data=>event.ports[0].postMessage(data);
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache=>status(cache,event.data==='keep-voices',report,event.data==='repair-game'))
    .catch(()=>report({state:'unavailable'})));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(scope.href)||req.headers.has('range'))return;
  const url=new URL(req.url);
  const local=url.pathname.slice(scope.pathname.length);
  const navigate=['','index.html','oche_light.html'].includes(local);
  if(!navigate&&!/^(assets\/|src\/|vendor\/|manifest\.webmanifest$)/.test(local))return;
  event.respondWith((async()=>{
    const tag=url.searchParams.get('v');
    if(!navigate&&tag&&tag!==CACHE_TAG.slice(2)){
      // A page already at the board must not receive the next release's
      // code under its old URL. An old voice is usable only by its digest.
      if(!/^\d+$/.test(tag)||Number(tag)>Number(CACHE_TAG.slice(2)))return fetch(req);
      const cacheName=prefix+'v'+tag;
      const old=await caches.match(req,{cacheName});
      if(old)return old;
      const id=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local)?.[1];
      if(id){
        const bank=await caches.match(new URL('assets/voice-digests.json',scope),{cacheName});
        const expected=bank&&(await bank.json())[id];
        if(expected){
          const response=await fetch(req);
          const bytes=await verifiedBytes(response,expected);
          if(bytes)return buffered(response,bytes);
        }
      }
      return new Response('',{status:409});
    }
    const cache=await caches.open(CACHE_NAME);
    // An HTML document belongs to its matching modules and assets.
    const cached=await cache.match(navigate?'./'+(local||'index.html'):req);
    if(cached)return cached;
    try{
      const response=await fetch(req);
      if(response.ok&&!response.redirected&&url.searchParams.get('v')===CACHE_TAG.slice(2)){
        const voice=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local);
        if(voice||coreHashes[local]){
          const expected=voice?(await voiceBank(cache))[voice[1]]:coreHashes[local];
          if(!expected)return response;
          const bytes=await verifiedBytes(response,expected);
          if(!bytes)return new Response('',{status:502});
          try{await cache.put(req,buffered(response,bytes));}catch{/* playback still works when storage is full */}
          return buffered(response,bytes);
        }
        try{await cache.put(req,response.clone());}catch{/* quota reached */}
      }
      return response;
    }catch{
      return await cache.match(req,{ignoreSearch:true})||new Response('',{status:504});
    }
  })());
});
